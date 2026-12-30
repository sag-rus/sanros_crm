<?php

// Keep the exact wire JSON. The shared TEXT column is limited in bytes, not characters.
final class BookingResponseLog
{
    const TEXT_BYTES = 65535;

    public static function write($db, $id, $json, $count)
    {
        if (!$id) {
            return false; // The initial INSERT already failed. Never reuse an earlier ID.
        }

        $bytes = strlen($json);
        $stage = 'answer';
        try {
            $answer = $json;
            if ($json === false) {
                $answer = '{"log_error":"json_encode"}';
            } elseif ($bytes > self::TEXT_BYTES) {
                // Only publish the pointer once the complete body has been saved.
                $stage = 'overflow';
                if (!$db->query('INSERT INTO `1_vpn_booking_response` (request_id, body_zlib) VALUES (?i, COMPRESS(?s))', $id, $json)) {
                    throw new RuntimeException();
                }
                $answer = json_encode([
                    'storage' => '1_vpn_booking_response',
                    'request_id' => (int)$id,
                    'bookings' => $count,
                    'bytes' => $bytes,
                    'sha256' => hash('sha256', $json),
                ]);
            }

            $stage = 'answer';
            if (!$db->query('UPDATE `1_vpn_req_log` SET answer=?s WHERE id=?i AND action=?s',
                $answer, $id, 'get_booking_data') || $db->affectedRows() !== 1) {
                throw new RuntimeException();
            }
            return $json !== false;
        } catch (Throwable $e) {
            // Neither SQL text nor guest data belongs in the server error log.
            error_log(sprintf('Booking response log failed: id=%d stage=%s bytes=%d', $id, $stage, $bytes));
            return false;
        }
    }
}
