<?php
/* Receives the enquiry form and emails it. Needs PHP 7.4 or newer.
   Change these two lines if the address or the domain changes. */
const SEND_TO   = 'jay@duchasglobal.com';
const SEND_FROM = 'website@duchasglobal.com';   // must be an address on the domain that hosts this site

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function stop(int $code, string $message): void {
    http_response_code($code);
    echo json_encode(['ok' => $code === 200, 'message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') stop(405, 'Use POST.');

$raw = file_get_contents('php://input', false, null, 0, 40001);
if ($raw === false || strlen($raw) > 40000) stop(413, 'The enquiry is too long.');
$in = json_decode($raw, true);
if (!is_array($in)) stop(400, 'The enquiry could not be read.');

/* Hidden field that people never see. If it is filled, the enquiry is probably spam:
   it is still emailed, with a mark in the subject, so a real buyer is never lost. */
$mark = empty($in['trap']) ? '' : '[Possible spam] ';

$line = fn($v, $max = 200) => mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', is_scalar($v) ? (string)$v : '') ?? ''), 0, $max);

$name  = $line($in['name'] ?? '');
$email = $line($in['email'] ?? '');
if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) stop(422, 'Name and a valid email are needed.');

/* Simple limit: one enquiry every 20 seconds from one visitor. */
$lock = sys_get_temp_dir() . '/dg_' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
if (is_file($lock) && time() - filemtime($lock) < 20) stop(429, 'Please wait a few seconds and send again.');
@touch($lock);

$rows = is_array($in['details'] ?? null) ? array_slice($in['details'], 0, 40) : [];
$body = "New enquiry from the Duchas Global website\r\n\r\n";
foreach ($rows as $r) {
    if (!is_array($r) || count($r) < 2) continue;
    $body .= $line($r[0], 80) . ': ' . $line($r[1], 3000) . "\r\n";
}
$body .= "\r\nReceived: " . gmdate('Y-m-d H:i') . " UTC\r\n";

$subject = $mark . 'Enquiry: ' . $line($in['subject'] ?? 'Website', 120);
$headers = [
    'From'         => 'Duchas Global website <' . SEND_FROM . '>',
    'Reply-To'     => $email,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
];
$subject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail(SEND_TO, $subject, $body, $headers, '-f' . SEND_FROM) || @mail(SEND_TO, $subject, $body, $headers);
$sent ? stop(200, 'Sent.') : stop(500, 'The server could not send the email.');
