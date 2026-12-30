<?php
require_once __DIR__."/../../vendor/autoload.php";
date_default_timezone_set("Asia/Baghdad");
$directory = dirname(__FILE__)."/../..";
define("_FOLDERSITE_", $directory);

include_once($directory."/core/sync/API/client.php");
require_once __DIR__."/API/site-callback.php";
require_once __DIR__."/booking-response-log.php";
include_once($directory."/core/functions.php");
include_once($directory."/core/lib/sms.php");
include_once($directory."/core/lib/Mysql.Class.php");
include_once($directory."/config.php");

include_once(_FOLDERSITE_."/core/sync/API/client.php");
include_once(_FOLDERSITE_."/core/sync/API/agency.php");
include_once(_FOLDERSITE_."/core/sync/API/object.php");
include_once(_FOLDERSITE_."/core/sync/API/payment.php");
include_once(_FOLDERSITE_."/core/sync/API/sitehelp.php");
include_once(_FOLDERSITE_."/core/sync/API/travelline.php");

include_once(_FOLDERSITE_."/core/functions.php");
include_once(_FOLDERSITE_."/core/lib/mail.php");
include_once(_FOLDERSITE_."/core/lib/sms.php");
include_once(_FOLDERSITE_."/core/lib/Mysql.Class.php");
include_once(_FOLDERSITE_."/config.php");
$conf = new JConfig;
$sync = $conf->sync_base;
$CRM = $conf->CRM;
$unisender_api_key = $conf->unisender_api_key;
$connect = connect_to_MySQL_directory();


define("DEFAULT_OBJECT_IMAGE", "http://tonia.ru/price/object/head/default.jpg");
$COLORS = array("success" => "#CAFFC3", "cancel" => "#FFD3C5", "info" => "#D0DDFF", "waiting" => "#E7C97C");

$CHAT_GROUP = array(
  1 => array("name" => "Оператор бронирования", "icon" => "fa-user-plus"),
  2 => array("name" => "Тех.поддержка", "icon" => "fa-cogs")
);
$CHAT_GROUP_AGENCY = array(
  1 => array("name" => "Оператор бронирования", "icon" => "fa-user-plus"),
  2 => array("name" => "Тех.поддержка", "icon" => "fa-cogs")
);
$CHAT_GROUP_CLIENT = array(
  1 => array("name" => "Оператор бронирования", "icon" => "fa-user-plus"),
  2 => array("name" => "Тех.поддержка", "icon" => "fa-cogs")
);
$CHAT_GROUP_OBJECT = array(
  1 => array("name" => "Оператор бронирования", "icon" => "fa-user-plus"),
  2 => array("name" => "Тех.поддержка", "icon" => "fa-cogs")
);


$onlinePaymentInfo = array(
  "link" => $conf->BANK_PAYMENT_LINK,
  "commission" => $conf->BANK_COM,
  "userName" => $conf->USERNAME_ALFA,
  "password" => $conf->PASSWORD_ALFA
);

$onlinePaymentInfoSber = array(
    "link" => $conf->BANK_PAYMENT_LINK_SBERBANK,
    "link_test" => $conf->BANK_PAYMENT_LINK_SBERBANK_TEST,
    "link_v2" => $conf->BANK_PAYMENT_LINK_SBERBANK_V2,
    "link_v3" => $conf->BANK_PAYMENT_LINK_SBERBANK_V3,
    "link_v4" => $conf->BANK_PAYMENT_LINK_SBERBANK_V4,
    "commission" => $conf->BANK_COM_SBERBANK,
    "userName" => $conf->USERNAME_SBERBANK,
    "userName_test" => $conf->USERNAME_SBERBANK_TEST,
    "userName_v2" => $conf->USERNAME_SBERBANK_V2,
    "userName_v3" => $conf->USERNAME_SBERBANK_V3,
    "userName_v4" => $conf->USERNAME_SBERBANK_V4,
    "password" => $conf->PASSWORD_SBERBANK,
    "password_test" => $conf->PASSWORD_SBERBANK_TEST,
    "password_v2" => $conf->PASSWORD_SBERBANK_V2,
    "password_v3" => $conf->PASSWORD_SBERBANK_V3,
    "password_v4" => $conf->PASSWORD_SBERBANK_V4
);

$onlinePaymentInfoAlfa = array(
  "link" => $conf->BANK_PAYMENT_LINK_ALFA,
  "commission" => $conf->BANK_COM_ALFA,
  "commission_qr" => $conf->BANK_COM_ALFA_QR,
  "userName" => $conf->USERNAME_ALFA,
  "password" => $conf->PASSWORD_ALFA
);

$clientCabinet = array(
  "link" => $conf->turist_cabinet
);
$contactInfo = array(
  "free-line" => $conf->linia
);
$objectCabinet = array(
  "link" => $conf->object_cabinet
);
$bonus = array(
  "bonus-booking" => $conf->bonus_rec,
  "bonus-affiliate" => $conf->bonus_ref
);

$config = ConfigCRM::getInstance();
$config->connect = $connect;
$config->onlinePaymentInfo = $onlinePaymentInfo;
$config->clientCabinet = $clientCabinet;
$config->objectCabinet = $objectCabinet;
$config->contactInfo = $contactInfo;
$config->bonus = $bonus;
$config->mail = $conf->email_module;
$config->directory = $directory;

$configNew = \App\lib\CRM\Config\Client::getInstance();

$configNew->connect = $connect;
$configNew->onlinePaymentInfo = $onlinePaymentInfoSber;
$configNew->onlinePaymentInfoAlfa = $onlinePaymentInfoAlfa;
$configNew->clientCabinet = $clientCabinet;
$configNew->objectCabinet = $objectCabinet;
$configNew->contactInfo = $contactInfo;
$configNew->bonus = $bonus;
$configNew->mail = $conf->email_module;
$configNew->directory = $directory;


//define("CABINET", $clientCabinet);
define("CABINET", "http://xn----7sba6aaba8akdsdekah.xn--p1ai/client/");

$token = "d9954a2ef753a0a688cd0dd07ceda98b83d6eb803731a633e9e16967fe767e00";

$client = new GuzzleHttp\Client(['verify' => false]);

if(!$connect->getRow("SELECT `id` FROM `object` LIMIT 1")) {
    $connect = connect_to_MySQL_directory();
    $config->connect = $connect;
    $configNew->connect = $connect;
}

if(!$connect || !$connect->getRow("SELECT `id` FROM `object` LIMIT 1")) {
  file_put_contents($directory."/core/sync/file/vpn-requests-error.log",'Database connection exception'.PHP_EOL,FILE_APPEND);
}

try {

  $request = json_decode($_POST['request'] ?? '', true);
  if (!is_array($request) || !is_string($request['action'] ?? null) || !is_string($request['data'] ?? null)) {
    http_response_code(400);
    echo json_encode(['success' => 0]);
    exit;
  }

  // Account and callback payloads may contain credentials, sessions or contacts.
  $private = in_array(strtolower($request['action']), [
    'authorization', 'authentication', 'registration', 'generate_phone_token', 'site_order_callback'
  ], true);
  $bookingResponse = strcasecmp($request['action'], 'get_booking_data') === 0;
  $log_id = 0;
  try {
    if ($connect->query("INSERT INTO `1_vpn_req_log` SET `datetime`=NOW(), `ip`=?s, `action`=?s, `query`=?s",
      $_POST['ip'] ?? '', $request['action'], $private ? '[private]' : print_r($request, true))) {
      $log_id = $connect->insertId();
    }
  } catch (Throwable $e) {
    if (!$bookingResponse) throw $e;
  }
  if ($bookingResponse && !$log_id) {
    error_log('Booking response log failed: stage=request');
  }

  if(isset($request['action']) && isset($request['data'])) {

    $respAr = [
      'title' => '',
      'msg' => '',
      'success' => ''
    ];

    if(function_exists($request['action'])) {
      $config = ConfigCRM::getInstance();
      $configNew = App\lib\CRM\Config\Client::getInstance();
      $requestData = json_decode(base64_decode($request['data']),true);

      if(isset($requestData["session"])) {
        $config->session = $requestData["session"];
        $configNew->session = $requestData["session"];
      }

      if(isset($requestData["object"])) {
        $config->object = $requestData["object"];
        $configNew->object = $requestData["object"];
      }

      if(isset($requestData["booking"])) {
        $config->booking = $requestData["booking"];
        $configNew->booking = $requestData["booking"];
      }

      $respAr['result'] = $request['action']($connect,$requestData,true);
      $respAr['success'] = 1;

    }
    else {
      $respAr['msg'] = "Action's method not exists";
      $respAr['title'] = 'Error';
    }

  }

  $json = json_encode($respAr);
  if ($bookingResponse) {
    BookingResponseLog::write($connect, $log_id, $json, count($respAr['result'] ?? []));
  } elseif ($log_id) {
    $connect->query("UPDATE `1_vpn_req_log` SET `answer`=?s WHERE `id`=?i",
      $private ? '[private]' : 'ANSWER: '.print_r($respAr, true), $log_id);
  }

  echo $json;

}
catch (Exception $e) {
  file_put_contents($directory."/core/sync/file/vpn-requests-error.log",$e->getMessage().PHP_EOL, FILE_APPEND);
}

?>
