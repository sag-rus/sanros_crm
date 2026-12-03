<?php
require_once __DIR__.'/comfort-booking-moderation.php';

/** Fetch first: a site failure must not look like a complete legacy-only export. */
function cb_sender_object_emails(array $legacy) {
    return cb_sender_merge_object_emails($legacy,cbm_request(['action'=>'object-emails']));
}

function cb_sender_merge_object_emails(array $legacy,array $response) {
    if(!isset($response['emails']) || !is_array($response['emails']))
        throw new RuntimeException('Не удалось получить полный список e-mail Comfort Booking.');
    $result=[];
    foreach($legacy as $email) {
        if(!is_string($email))continue;
        $email=trim($email);
        if($email!=='' && !isset($result[strtolower($email)]))$result[strtolower($email)]=$email;
    }
    foreach($response['emails'] as $email) {
        if(!is_string($email) || filter_var(trim($email),FILTER_VALIDATE_EMAIL)===false)
            throw new RuntimeException('Сайт вернул некорректный список e-mail Comfort Booking.');
        $email=trim($email);$key=strtolower($email);
        if(!isset($result[$key]))$result[$key]=$email;
    }
    return array_values($result);
}
