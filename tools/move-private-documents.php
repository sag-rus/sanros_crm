<?php
// Run from the published CRM checkout with administrative rights.
if (PHP_SAPI!=='cli' || !function_exists('posix_geteuid') || posix_geteuid()!==0
    || !in_array($argv[1] ?? '', ['--prepare','--apply'],true)) {
    fwrite(STDERR,"Usage (root): php tools/move-private-documents.php --prepare|--apply\n");
    exit(2);
}
require dirname(__DIR__).'/core/private-documents.php';
$base='/var/lib/sanata-crm';
$root=$base.'/documents';
$legacy=realpath(dirname(__DIR__).'/temp');
if (!$legacy || $legacy!==dirname(__DIR__).'/temp' || getenv('SANATA_CRM_DOCUMENT_DIR')) {
    throw new RuntimeException('Unexpected storage configuration');
}
foreach ([$base,$root,$root.'/forms',$root.'/schet',$root.'/stage',$root.'/legacy-upload'] as $dir) {
    if (is_link($dir) || (!is_dir($dir) && !mkdir($dir,0750))) throw new RuntimeException('Cannot prepare private storage');
    $writable=in_array(basename($dir),['forms','schet','stage'],true);
    if (!chown($dir,$writable?'www-data':'root') || !chgrp($dir,'www-data') || !chmod($dir,0750)) {
        throw new RuntimeException('Cannot restrict storage permissions');
    }
}
if ($argv[1]==='--prepare') { echo "Private storage ready\n"; exit; }

$plan=[];
foreach (['forms','schet','upload'] as $bucket) {
    $source=$legacy.'/'.$bucket;
    if (!file_exists($source) && !is_link($source)) continue;
    if (!is_dir($source) || is_link($source)) throw new RuntimeException('Unexpected source '.$bucket);
    foreach (new FilesystemIterator($source,FilesystemIterator::SKIP_DOTS) as $item) {
        $name=$item->getFilename();
        if ($bucket==='upload' && strtolower(pathinfo($name,PATHINFO_EXTENSION))!=='pdf') continue;
        if (!$item->isFile() || $item->isLink() || !crm_document_valid_name($name)) {
            throw new RuntimeException('Unexpected entry in '.$bucket);
        }
        $target=$root.'/'.($bucket==='upload'?'legacy-upload':$bucket).'/'.$name;
        if (file_exists($target) || is_link($target)) throw new RuntimeException('Storage collision in '.$bucket);
        // Preserve files by atomic rename; do not silently copy-and-unlink across devices.
        if (stat($source)['dev']!==stat(dirname($target))['dev']) throw new RuntimeException('Move requires the same filesystem');
        $plan[]=[$bucket,$item->getPathname(),$target];
    }
}
$moved=['forms'=>0,'schet'=>0,'upload'=>0];
foreach ($plan as list($bucket,$from,$to)) {
    if (!rename($from,$to)) throw new RuntimeException('Move failed in '.$bucket);
    if (!chown($to,$bucket==='upload'?'root':'www-data') || !chgrp($to,'www-data') || !chmod($to,0600)) {
        throw new RuntimeException('Cannot restrict moved file in '.$bucket);
    }
    $moved[$bucket]++;
}
foreach (['forms','schet'] as $bucket) {
    $source=$legacy.'/'.$bucket;
    if (is_dir($source) && !rmdir($source)) throw new RuntimeException('Unexpected remaining files in '.$bucket);
}
echo json_encode($moved),PHP_EOL;
