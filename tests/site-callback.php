<?php
require __DIR__.'/../core/sync/API/site-callback.php';

function select_index_source($source) { return $source === 'yandex-direct' ? 2 : 1; }
class CallbackFixture
{
    public $rows = [];
    public $fail = false;
    public function query($sql, $fields)
    {
        if ($sql !== 'INSERT INTO order_call_back SET ?u') {
            throw new LogicException('Unexpected operation');
        }
        if ($this->fail) {
            throw new RuntimeException('Synthetic storage error');
        }
        $this->rows[] = $fields;
        return true;
    }
    public function insertId() { return count($this->rows); }
}

$db = new CallbackFixture();
$data = ['website'=>'example.invalid', 'telephone'=>'70000000000', 'name'=>'Тест',
    'question'=>'<b>Вопрос</b>', 'source'=>'yandex-direct', 'page'=>'/test'];
if (site_order_callback($db, $data) !== ['success'=>1,'id'=>1]
    || $db->rows[0]['source'] !== 2 || $db->rows[0]['question'] !== 'Вопрос'
    || isset($db->rows[0]['callback_time'])) {
    throw new LogicException('Callback mapping');
}
$time = '2027-01-01 11:00';
site_order_callback($db, ['callback_time'=>$time]+$data);
if ($db->rows[1]['callback_time'] !== strtotime($time)) {
    throw new LogicException('Callback time');
}
foreach ([['telephone'=>'123'],['source'=>[]],['website'=>''],['name'=>'<br>']] as $invalid) {
    if (site_order_callback($db, $invalid+$data)['success'] !== 0) {
        throw new LogicException('Accepted bad input');
    }
}
$db->fail = true;
if (site_order_callback($db, $data)['success'] !== 0 || count($db->rows) !== 2) {
    throw new LogicException('False confirmation');
}
echo "PASS: callback fields, source, requested time, invalid data and DB failure\n";
