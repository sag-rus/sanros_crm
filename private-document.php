<?php
require_once __DIR__.'/core/lib/Mysql.Class.php';
require_once __DIR__.'/core/functions.php';
require_once __DIR__.'/core/private-documents.php';

if (!in_array($_SERVER['REQUEST_METHOD'] ?? '', ['GET','HEAD'], true)) {
    http_response_code(405);
    exit;
}
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');
$session=$_COOKIE['session'] ?? null;
$id=$_GET['id'] ?? null;
$name=$_GET['doc'] ?? null;
if (!is_string($session) || $session==='') { http_response_code(403); exit; }
if (!is_string($id) || !ctype_digit($id) || (int)$id<=0 || !crm_document_valid_name($name)) {
    http_response_code(404); exit;
}
$connect=connect_to_MySQL();
if (!crm_document_staff($connect,$session)) { http_response_code(403); exit; }
$json=$connect->getOne("SELECT doc_schet_san FROM reckoning WHERE id=?i",(int)$id);
if (!crm_document_attachment_is_linked($json,$name)) { http_response_code(404); exit; }
try {
    $file=crm_document_path('schet',$name);
} catch (RuntimeException $e) {
    http_response_code(503); exit;
}
if (is_link($file) || !is_file($file) || !is_readable($file) || !($handle=fopen($file,'rb'))) {
    http_response_code(404); exit;
}
$isPdf=strcasecmp(pathinfo($name,PATHINFO_EXTENSION),'pdf')===0 && fread($handle,5)==='%PDF-';
rewind($handle);
header('Content-Type: '.($isPdf?'application/pdf':'application/octet-stream'));
header('Content-Disposition: '.($isPdf?'inline':'attachment')."; filename*=UTF-8''".rawurlencode($name));
header('Content-Length: '.fstat($handle)['size']);
if ($_SERVER['REQUEST_METHOD']==='GET') fpassthru($handle);
fclose($handle);
