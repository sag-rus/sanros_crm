<?php
/** Read-only production smoke check: no synchronization, preview, commit or payment writes. */
if(PHP_SAPI!=='cli')exit(1);
require dirname(__DIR__).'/core/comfort-booking-request-state.php';
$p=cbr_db();$id=isset($argv[1])?(int)$argv[1]:(int)$p->query("SELECT id FROM reckoning WHERE cb_submission_key IS NOT NULL AND cb_submission_key<>'' ORDER BY id DESC LIMIT 1")->fetchColumn();
if(!$id)throw new RuntimeException('No website CB request to inspect');
$q=$p->prepare('SELECT id_obj FROM reckoning WHERE id=?');$q->execute([$id]);$hotel=(int)$q->fetchColumn();
$start=microtime(true);$d=cbr_request(['action'=>'detail','requestId'=>$id,'requestHotelId'=>$hotel,'actor'=>1,'actorRights'=>6]);
echo json_encode(['requestId'=>$id,'isDraft'=>!empty($d['isDraft']),'managerWorkflow'=>!empty($d['managerWorkflow']),
 'status'=>$d['booking']['status']??null,'delivery'=>$d['delivery']??null,'documentsReady'=>cbr_documents_ready($d),
 'cancellationEstimateLines'=>count($d['cancellationEstimate']['lines']??[]),
 'elapsedMs'=>round((microtime(true)-$start)*1000)],JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT).PHP_EOL;
