<?php
require __DIR__.'/../core/comfort-booking-sender-emails.php';
$legacy=[' Old@example.org ','request@example.org','old@example.org',''];
$result=cb_sender_merge_object_emails($legacy,['emails'=>['OLD@example.org','cb@example.org','CB@example.org']]);
if($result!==['Old@example.org','request@example.org','cb@example.org'])throw new RuntimeException('Merge lost legacy addresses or duplicated contacts');
foreach([[],['emails'=>null],['emails'=>'wrong'],['emails'=>[['email'=>'test@example.org']]],['emails'=>['bad']]] as $bad){
    $failed=false;try{cb_sender_merge_object_emails($legacy,$bad);}catch(RuntimeException $e){$failed=true;}
    if(!$failed)throw new RuntimeException('Incomplete response accepted');
}
if(cb_sender_merge_object_emails([],['emails'=>[]])!==[])throw new RuntimeException('Empty export');
echo "Sender email merge checks passed\n";
