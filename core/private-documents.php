<?php

function crm_document_valid_name($name)
{
    return is_string($name) && $name !== '' && $name !== '.' && $name !== '..'
        && !preg_match('~[/\\\\\x00-\x1f\x7f]~', $name);
}

function crm_document_path($bucket, $name)
{
    if (!in_array($bucket, ['forms','schet','stage'], true) || !crm_document_valid_name($name)) {
        throw new InvalidArgumentException('Invalid document reference');
    }
    $root = realpath(getenv('SANATA_CRM_DOCUMENT_DIR') ?: '/var/lib/sanata-crm/documents');
    $webRoot = realpath($_SERVER['DOCUMENT_ROOT'] ?? '/var/www');
    $dir = $root ? realpath($root.'/'.$bucket) : false;
    if (!$dir || $dir !== $root.'/'.$bucket
        || strpos($dir.'/', '/var/www/') === 0
        || ($webRoot && $webRoot !== '/' && strpos($dir.'/', $webRoot.'/') === 0)) {
        throw new RuntimeException('Private document storage unavailable');
    }
    return $dir.'/'.$name;
}

function crm_document_staff($connect, $session)
{
    if (!is_string($session) || $session === '' || strlen($session)>128) return false;
    return (int)$connect->getOne("SELECT u.id FROM session s JOIN users u ON u.login=s.login
        WHERE s.id_session=?s AND u.rights>0 LIMIT 1", $session)>0;
}

function crm_document_link($id, $name)
{
    return 'private-document.php?id='.(int)$id.'&doc='.rawurlencode($name);
}

function crm_document_attachment_is_linked($json, $name)
{
    if (!crm_document_valid_name($name)) return false;
    foreach ((array)json_decode((string)$json,true) as $item) {
        if (($item['doc'] ?? null) === $name) return true;
    }
    return false;
}
