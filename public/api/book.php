<?php
declare(strict_types=1);

const BOOKING_TIME_ZONE = 'Europe/Paris';
const BOOKING_LENGTH_MINUTES = 45;
const BOOKING_MAX_DAYS_AHEAD = 30;
const LIMIT_ATTEMPTS_PER_IP_PER_HOUR = 10;
const LIMIT_BOOKINGS_PER_IP_PER_DAY = 2;
const LIMIT_BOOKINGS_TOTAL_PER_DAY = 5;
const AVAILABILITY_CACHE_SECONDS = 60;
const GOOGLE_CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

class BookingApiException extends RuntimeException
{
    public $httpStatus;

    public function __construct(string $message, int $httpStatus)
    {
        parent::__construct($message);
        $this->httpStatus = $httpStatus;
    }
}

function respond(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function base64UrlEncode(string $value): string
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function loadBookingConfig(): array
{
    $documentRoot = $_SERVER['DOCUMENT_ROOT'] ?? '';
    $resolvedDocumentRoot = $documentRoot !== '' ? realpath($documentRoot) : false;
    $directories = [dirname(__DIR__, 2)];

    if ($documentRoot !== '') {
        $directories[] = dirname($resolvedDocumentRoot !== false ? $resolvedDocumentRoot : $documentRoot);
    }

    $homeDirectory = getenv('HOME');
    if (is_string($homeDirectory) && $homeDirectory !== '') {
        $directories[] = $homeDirectory;
    }

    $accountDirectory = null;
    $credentialPath = null;
    foreach (array_unique($directories) as $directory) {
        $candidate = rtrim($directory, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'calendar-service-account.json';
        if (is_file($candidate)) {
            if (!is_readable($candidate)) {
                error_log('Kesmez Studio booking endpoint: calendar-service-account.json is not readable for PHP.');
                throw new BookingApiException('Die Buchung ist gerade nicht erreichbar.', 503);
            }

            $accountDirectory = $directory;
            $credentialPath = $candidate;
            break;
        }
    }

    if ($accountDirectory === null || $credentialPath === null) {
        error_log('Kesmez Studio booking endpoint: calendar-service-account.json was not found in the account directory candidates.');
        throw new BookingApiException('Die Buchung ist gerade nicht erreichbar.', 503);
    }

    $settingsPath = rtrim($accountDirectory, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'calendar-config.php';
    if (!is_file($settingsPath) || !is_readable($settingsPath)) {
        throw new BookingApiException('Die Kalenderverbindung ist noch nicht vollständig eingerichtet.', 503);
    }

    $credentials = json_decode((string) file_get_contents($credentialPath), true);
    $settings = require $settingsPath;

    if (
        !is_array($credentials) ||
        empty($credentials['client_email']) ||
        empty($credentials['private_key']) ||
        empty($credentials['token_uri']) ||
        !is_array($settings) ||
        empty($settings['calendar_id']) ||
        strpos((string) $settings['calendar_id'], 'PASTE_') === 0
    ) {
        throw new BookingApiException('Die Kalenderverbindung ist noch nicht vollständig eingerichtet.', 503);
    }

    return [$credentials, (string) $settings['calendar_id'], $accountDirectory, $settings];
}

function googleAccessToken(array $credentials): string
{
    static $cachedToken = null;
    static $cachedUntil = 0;

    if (is_string($cachedToken) && $cachedUntil > time() + 60) {
        return $cachedToken;
    }

    $now = time();
    $claims = [
        'iss' => $credentials['client_email'],
        'scope' => GOOGLE_CALENDAR_SCOPE,
        'aud' => $credentials['token_uri'],
        'iat' => $now,
        'exp' => $now + 3600,
    ];
    $unsignedToken = base64UrlEncode(json_encode(['alg' => 'RS256', 'typ' => 'JWT'])) . '.' .
        base64UrlEncode(json_encode($claims));
    $signature = '';

    if (!openssl_sign($unsignedToken, $signature, $credentials['private_key'], OPENSSL_ALGO_SHA256)) {
        throw new RuntimeException('Could not sign the Google service account assertion.');
    }

    $assertion = $unsignedToken . '.' . base64UrlEncode($signature);
    $tokenResponse = httpRequest(
        'POST',
        $credentials['token_uri'],
        ['Content-Type: application/x-www-form-urlencoded'],
        http_build_query([
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $assertion,
        ])
    );

    if ($tokenResponse['status'] < 200 || $tokenResponse['status'] >= 300) {
        throw new RuntimeException('Google rejected the service account authentication.');
    }

    $tokenData = json_decode($tokenResponse['body'], true);
    if (empty($tokenData['access_token'])) {
        throw new RuntimeException('Google returned no access token.');
    }

    $cachedToken = (string) $tokenData['access_token'];
    $cachedUntil = $now + (int) ($tokenData['expires_in'] ?? 3600);

    return $cachedToken;
}

function httpRequest(string $method, string $url, array $headers, ?string $body = null): array
{
    if (!function_exists('curl_init')) {
        throw new RuntimeException('The PHP cURL extension is not available.');
    }

    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_POSTFIELDS => $body,
    ]);

    $responseBody = curl_exec($curl);
    $responseStatus = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $curlError = curl_error($curl);
    curl_close($curl);

    if ($responseBody === false) {
        throw new RuntimeException('Google Calendar request failed: ' . $curlError);
    }

    return ['status' => $responseStatus, 'body' => (string) $responseBody];
}

function googleCalendarRequest(
    string $method,
    string $url,
    array $credentials,
    ?array $payload = null
): array {
    $headers = [
        'Authorization: Bearer ' . googleAccessToken($credentials),
        'Accept: application/json',
    ];
    $body = null;

    if ($payload !== null) {
        $headers[] = 'Content-Type: application/json';
        $body = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    $response = httpRequest($method, $url, $headers, $body);
    $data = json_decode($response['body'], true);

    if ($response['status'] < 200 || $response['status'] >= 300 || !is_array($data)) {
        throw new RuntimeException('Google Calendar API returned HTTP ' . $response['status'] . '.');
    }

    return $data;
}

function getFreeBusy(string $calendarId, array $credentials, DateTimeImmutable $start, DateTimeImmutable $end): array
{
    $result = googleCalendarRequest(
        'POST',
        'https://www.googleapis.com/calendar/v3/freeBusy',
        $credentials,
        [
            'timeMin' => $start->format(DateTimeInterface::RFC3339),
            'timeMax' => $end->format(DateTimeInterface::RFC3339),
            'timeZone' => BOOKING_TIME_ZONE,
            'items' => [['id' => $calendarId]],
        ]
    );

    $calendar = $result['calendars'][$calendarId] ?? null;
    if (!is_array($calendar) || !empty($calendar['errors'])) {
        throw new RuntimeException('Google Calendar did not return availability for the configured calendar.');
    }

    return $calendar['busy'] ?? [];
}

function bookingWindow(DateTimeImmutable $date): ?array
{
    $windows = [
        1 => [16, 20],
        3 => [16, 20],
        5 => [16, 20],
        6 => [12, 18],
    ];

    return $windows[(int) $date->format('N')] ?? null;
}

function overlapsBusyTime(DateTimeImmutable $start, DateTimeImmutable $end, array $busyTimes): bool
{
    foreach ($busyTimes as $busy) {
        if (empty($busy['start']) || empty($busy['end'])) {
            continue;
        }

        $busyStart = new DateTimeImmutable($busy['start']);
        $busyEnd = new DateTimeImmutable($busy['end']);
        if ($start < $busyEnd && $end > $busyStart) {
            return true;
        }
    }

    return false;
}

function getAvailability(string $calendarId, array $credentials): array
{
    $zone = new DateTimeZone(BOOKING_TIME_ZONE);
    $today = new DateTimeImmutable('today', $zone);
    $firstDay = $today->modify('+1 day'); // keine Buchung am selben Tag
    $lastDay = $today->modify('+' . BOOKING_MAX_DAYS_AHEAD . ' days');
    $busyTimes = getFreeBusy($calendarId, $credentials, $firstDay, $lastDay->modify('+1 day'));
    $availability = [];

    for ($date = $firstDay; $date <= $lastDay; $date = $date->modify('+1 day')) {
        $window = bookingWindow($date);
        if ($window === null) {
            continue;
        }

        $slots = [];
        for ($minute = $window[0] * 60; $minute + BOOKING_LENGTH_MINUTES <= $window[1] * 60; $minute += BOOKING_LENGTH_MINUTES) {
            $start = $date->setTime(intdiv($minute, 60), $minute % 60);
            $end = $start->modify('+' . BOOKING_LENGTH_MINUTES . ' minutes');

            if (overlapsBusyTime($start, $end, $busyTimes)) {
                continue;
            }

            $slots[] = $start->format('H:i');
        }

        if ($slots !== []) {
            $availability[$date->format('Y-m-d')] = $slots;
        }
    }

    return $availability;
}

function getCachedAvailability(string $calendarId, array $credentials, string $accountDirectory): array
{
    // Schützt das Google-Kontingent, wenn jemand die Abfrage massenhaft aufruft.
    $path = $accountDirectory . '/calendar-availability.json';
    $day = (new DateTimeImmutable('today', new DateTimeZone(BOOKING_TIME_ZONE)))->format('Y-m-d');
    $cached = is_file($path) ? json_decode((string) file_get_contents($path), true) : null;

    if (
        is_array($cached) && is_array($cached['availability'] ?? null) &&
        ($cached['day'] ?? '') === $day &&
        ($cached['created'] ?? 0) > time() - AVAILABILITY_CACHE_SECONDS
    ) {
        return $cached['availability'];
    }

    $availability = getAvailability($calendarId, $credentials);
    file_put_contents($path, json_encode([
        'day' => $day,
        'created' => time(),
        'availability' => $availability,
    ]), LOCK_EX);

    return $availability;
}

/**
 * Liest und schreibt die Zähler für den Spamschutz. Gespeichert werden nur
 * Hashwerte von IP und E-Mail, abgelaufene Einträge werden entfernt.
 */
function withLimitState(string $accountDirectory, callable $callback): void
{
    $handle = fopen($accountDirectory . '/calendar-booking-state.json', 'c+');
    if ($handle === false || !flock($handle, LOCK_EX)) {
        throw new RuntimeException('Could not open the booking limit state.');
    }

    try {
        $state = json_decode((string) stream_get_contents($handle), true);
        $state = is_array($state) ? $state : [];
        $now = time();
        $state['attempts'] = array_values(array_filter($state['attempts'] ?? [], function ($entry) use ($now) {
            return $entry['at'] > $now - 3600;
        }));
        $state['bookings'] = array_values(array_filter($state['bookings'] ?? [], function ($entry) use ($now) {
            return $entry['at'] > $now - 86400;
        }));
        $state['emails'] = array_filter($state['emails'] ?? [], function ($until) use ($now) {
            return $until > $now;
        });

        $callback($state);

        $json = json_encode($state);
        if (!ftruncate($handle, 0) || !rewind($handle) || fwrite($handle, $json) !== strlen($json)) {
            throw new RuntimeException('Could not store the booking limit state.');
        }
    } finally {
        flock($handle, LOCK_UN);
        fclose($handle);
    }
}

/**
 * Prüft per DNS, ob die Domain der Adresse E-Mails empfangen kann. Ob das
 * Postfach existiert, lässt sich so nicht feststellen.
 */
function emailDomainAcceptsMail(string $email): bool
{
    $domain = substr((string) strrchr($email, '@'), 1) . '.';
    $mxRecords = @dns_get_record($domain, DNS_MX);
    if ($mxRecords === false) {
        return true; // DNS gestört: echte Interessierte nicht abweisen
    }
    if ($mxRecords !== []) {
        foreach ($mxRecords as $record) {
            if (!in_array($record['target'] ?? '', ['', '.'], true)) {
                return true;
            }
        }
        return false; // "Null MX": die Domain nimmt ausdrücklich keine E-Mails an
    }

    // Ohne MX-Eintrag wird laut Standard direkt an die Domain zugestellt.
    return @dns_get_record($domain, DNS_A) !== [] || @dns_get_record($domain, DNS_AAAA) !== [];
}

function clientIpHash(string $secret): string
{
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $packed = @inet_pton($ip);
    if ($packed !== false && strlen($packed) === 16) {
        $ip = bin2hex(substr($packed, 0, 8)); // IPv6: ein Anschluss hat meist ein ganzes /64-Netz
    }

    return hash_hmac('sha256', 'ip:' . $ip, $secret);
}

function sendBookingNotification(array $settings, string $calendarId, string $name, string $email, DateTimeImmutable $start): void
{
    $recipient = (string) ($settings['notify_email'] ?? $calendarId);
    if (filter_var($recipient, FILTER_VALIDATE_EMAIL) === false) {
        error_log('Kesmez Studio booking endpoint: notify_email is missing or invalid.');
        return;
    }

    $headers = [
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
        'Reply-To' => $email,
    ];
    $sender = (string) ($settings['mail_from'] ?? '');
    if (filter_var($sender, FILTER_VALIDATE_EMAIL) !== false) {
        $headers['From'] = 'Kesmez Studio <' . $sender . '>';
    }

    $subject = 'Neue Buchung: Erstgespräch am ' . $start->format('d.m.Y, H:i') . ' Uhr';
    $text = "Neues Erstgespräch gebucht.\n\nTermin: " . $start->format('d.m.Y, H:i') . " Uhr\nName: " . $name . "\nE-Mail: " . $email . "\n";

    if (!mail($recipient, '=?UTF-8?B?' . base64_encode($subject) . '?=', chunk_split(base64_encode($text)), $headers)) {
        error_log('Kesmez Studio booking endpoint: the notification email could not be sent.');
    }
}

function checkSameOrigin(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
    $requestHost = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    $requestHost = preg_replace('/:\\d+$/', '', $requestHost);

    if ($originHost === '' || $originHost !== $requestHost) {
        throw new BookingApiException('Ungültige Anfrage.', 403);
    }
}

function createBooking(array $request, string $calendarId, array $credentials, string $accountDirectory, array $settings): void
{
    $name = isset($request['name']) && is_string($request['name']) ? trim($request['name']) : '';
    $email = isset($request['email']) && is_string($request['email']) ? trim($request['email']) : '';
    $dateValue = isset($request['date']) && is_string($request['date']) ? $request['date'] : '';
    $timeValue = isset($request['time']) && is_string($request['time']) ? $request['time'] : '';

    // Unsichtbares Feld: Menschen lassen es leer, einfache Bots füllen es aus.
    if (($request['contact_reference'] ?? '') !== '') {
        throw new BookingApiException('Die Buchung konnte nicht angenommen werden.', 400);
    }

    // Google Kalender stellt HTML und Links dar, deshalb sind beide im Namen nicht erlaubt.
    if (preg_match('~[<>\x00-\x1F\x7F]|://|www\.~i', $name)) {
        throw new BookingApiException('Bitte geben Sie nur Ihren Namen ein.', 400);
    }

    if (
        strlen($name) < 2 || strlen($name) > 360 ||
        filter_var($email, FILTER_VALIDATE_EMAIL) === false || strlen($email) > 254 ||
        ($request['privacyAccepted'] ?? false) !== true ||
        !preg_match('/^\\d{4}-\\d{2}-\\d{2}$/', $dateValue) ||
        !preg_match('/^\\d{2}:\\d{2}$/', $timeValue)
    ) {
        throw new BookingApiException('Bitte prüfen Sie Ihre Angaben und die Datenschutzeinwilligung.', 400);
    }

    $zone = new DateTimeZone(BOOKING_TIME_ZONE);
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $dateValue, $zone);
    $today = new DateTimeImmutable('today', $zone);
    $lastDay = $today->modify('+' . BOOKING_MAX_DAYS_AHEAD . ' days');

    if ($date !== false && $date->format('Y-m-d') === $today->format('Y-m-d')) {
        throw new BookingApiException('Am selben Tag ist keine Buchung möglich. Bitte wählen Sie einen späteren Tag.', 400);
    }

    if ($date === false || $date->format('Y-m-d') !== $dateValue || $date < $today || $date > $lastDay) {
        throw new BookingApiException('Dieser Tag liegt nicht im Buchungszeitraum.', 400);
    }

    $window = bookingWindow($date);
    if ($window === null) {
        throw new BookingApiException('An diesem Tag werden keine Gespräche angeboten.', 400);
    }

    [$hour, $minute] = array_map('intval', explode(':', $timeValue));
    if ($hour > 23 || $minute > 59) {
        throw new BookingApiException('Diese Uhrzeit ist ungültig.', 400);
    }

    $start = $date->setTime($hour, $minute);
    $end = $start->modify('+' . BOOKING_LENGTH_MINUTES . ' minutes');
    $firstSlot = $date->setTime($window[0], 0);

    if (
        $start < $firstSlot ||
        ($hour * 60 + $minute - $window[0] * 60) % 45 !== 0 ||
        $end->format('Y-m-d') !== $dateValue ||
        ((int) $end->format('G') * 60 + (int) $end->format('i')) > $window[1] * 60
    ) {
        throw new BookingApiException('Diese Uhrzeit ist nicht mehr verfügbar.', 400);
    }

    $secret = hash('sha256', $credentials['private_key']);
    $ipHash = clientIpHash($secret);
    $emailHash = hash_hmac('sha256', 'email:' . strtolower($email), $secret);

    withLimitState($accountDirectory, function (array &$state) use ($ipHash) {
        if (count(array_keys(array_column($state['attempts'], 'ip'), $ipHash, true)) >= LIMIT_ATTEMPTS_PER_IP_PER_HOUR) {
            throw new BookingApiException('Zu viele Versuche. Bitte versuchen Sie es später erneut.', 429);
        }
        $state['attempts'][] = ['ip' => $ipHash, 'at' => time()];
    });

    if (!emailDomainAcceptsMail($email)) {
        throw new BookingApiException('Diese E-Mail-Adresse kann keine Nachrichten empfangen. Bitte prüfen Sie die Schreibweise.', 400);
    }

    $lock = fopen($accountDirectory . '/calendar-booking.lock', 'c');
    if ($lock === false || !flock($lock, LOCK_EX)) {
        throw new RuntimeException('Could not acquire the booking lock.');
    }

    try {
        withLimitState($accountDirectory, function (array &$state) use ($ipHash, $emailHash) {
            if (isset($state['emails'][$emailHash])) {
                throw new BookingApiException('Für diese E-Mail-Adresse ist bereits ein Termin gebucht. Bitte schreiben Sie uns, wenn Sie ihn ändern möchten.', 429);
            }
            if (
                count($state['bookings']) >= LIMIT_BOOKINGS_TOTAL_PER_DAY ||
                count(array_keys(array_column($state['bookings'], 'ip'), $ipHash, true)) >= LIMIT_BOOKINGS_PER_IP_PER_DAY
            ) {
                throw new BookingApiException('Zurzeit sind keine weiteren Online-Buchungen möglich. Bitte versuchen Sie es morgen erneut oder schreiben Sie uns eine E-Mail.', 429);
            }
        });

        $busyTimes = getFreeBusy($calendarId, $credentials, $start, $end);
        if (overlapsBusyTime($start, $end, $busyTimes)) {
            throw new BookingApiException('Dieser Termin wurde gerade vergeben. Bitte wählen Sie eine andere Uhrzeit.', 409);
        }

        $event = [
            'summary' => 'Erstgespräch – Kesmez Studio',
            'description' => "Online gebuchtes Erstgespräch.\nName: " . $name . "\nE-Mail: " . $email,
            'start' => [
                'dateTime' => $start->format(DateTimeInterface::RFC3339),
                'timeZone' => BOOKING_TIME_ZONE,
            ],
            'end' => [
                'dateTime' => $end->format(DateTimeInterface::RFC3339),
                'timeZone' => BOOKING_TIME_ZONE,
            ],
            'visibility' => 'private',
        ];
        $eventUrl = 'https://www.googleapis.com/calendar/v3/calendars/' . rawurlencode($calendarId) . '/events?sendUpdates=all';
        googleCalendarRequest('POST', $eventUrl, $credentials, $event);

        withLimitState($accountDirectory, function (array &$state) use ($ipHash, $emailHash, $end) {
            $state['bookings'][] = ['ip' => $ipHash, 'at' => time()];
            $state['emails'][$emailHash] = $end->getTimestamp();
        });
        @unlink($accountDirectory . '/calendar-availability.json');
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }

    sendBookingNotification($settings, $calendarId, $name, $email, $start);
}

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    [$credentials, $calendarId, $accountDirectory, $settings] = loadBookingConfig();

    if ($method === 'GET' && ($_GET['action'] ?? '') === 'availability') {
        respond(200, ['availability' => getCachedAvailability($calendarId, $credentials, $accountDirectory)]);
    }

    if ($method !== 'POST') {
        respond(405, ['message' => 'Diese Anfrage wird nicht unterstützt.']);
    }

    checkSameOrigin();
    $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($contentLength > 10000) {
        throw new BookingApiException('Die Anfrage ist zu groß.', 413);
    }

    $request = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($request)) {
        throw new BookingApiException('Die Anfrage konnte nicht gelesen werden.', 400);
    }

    createBooking($request, $calendarId, $credentials, $accountDirectory, $settings);
    respond(201, ['message' => 'Der Termin wurde in den Kalender eingetragen.']);
} catch (BookingApiException $error) {
    respond($error->httpStatus, ['message' => $error->getMessage()]);
} catch (Throwable $error) {
    error_log('Kesmez Studio booking endpoint: ' . $error->getMessage());
    respond(503, ['message' => 'Die Buchung ist gerade nicht erreichbar. Bitte versuchen Sie es später erneut.']);
}
