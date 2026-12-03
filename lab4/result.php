<?php

$options = [
    'cpp'  => 'C++',
    'php'  => 'PHP',
    'java' => 'Java',
];

$file = __DIR__ . '/votes.txt';

function parseVotes($text, $options)
{
    $counts = array_fill_keys(array_keys($options), 0);
    foreach (explode("\n", $text) as $line) {
        $parts = explode('=', trim($line), 2);
        if (count($parts) === 2 && isset($counts[$parts[0]])) {
            $counts[$parts[0]] = (int) $parts[1];
        }
    }
    return $counts;
}

function formatVotes($counts)
{
    $text = '';
    foreach ($counts as $key => $count) {
        $text .= $key . '=' . $count . "\n";
    }
    return $text;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $lang = $_POST['lang'] ?? '';

    if (!array_key_exists($lang, $options)) {
        header('Location: result.php?error=1', true, 303);
        exit;
    }

    $fp = fopen($file, 'c+');
    if ($fp === false) {
        exit('Не вдалося відкрити файл votes.txt');
    }

    flock($fp, LOCK_EX);

    $counts = parseVotes(stream_get_contents($fp), $options);
    $counts[$lang]++;

    ftruncate($fp, 0);   // очищаємо файл
    rewind($fp);         // переходимо на початок
    fwrite($fp, formatVotes($counts));
    fflush($fp);         // записуємо на диск до зняття блокування

    flock($fp, LOCK_UN);
    fclose($fp);

    header('Location: result.php?voted=1', true, 303);
    exit;
}

// Показ результатів (GET)
if (!file_exists($file)) {
    file_put_contents($file, formatVotes(array_fill_keys(array_keys($options), 0)), LOCK_EX);
}

$fp = fopen($file, 'r');
flock($fp, LOCK_SH);
$counts = parseVotes(stream_get_contents($fp), $options);
flock($fp, LOCK_UN);
fclose($fp);

$total = array_sum($counts);
?>
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Результати голосування</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="poll">
        <p>Результати голосування</p>

        <?php if (isset($_GET['voted'])): ?>
            <p class="msg">Дякуємо, ваш голос зараховано!</p>
        <?php elseif (isset($_GET['error'])): ?>
            <p class="msg error">Оберіть один із запропонованих варіантів.</p>
        <?php endif; ?>

        <table>
            <tr>
                <th>Мова</th>
                <th>Голосів</th>
                <th>%</th>
                <th></th>
            </tr>
            <?php foreach ($options as $key => $label): ?>
                <?php $percent = $total > 0 ? round($counts[$key] * 100 / $total, 1) : 0; ?>
                <tr>
                    <td><?= htmlspecialchars($label) ?></td>
                    <td><?= $counts[$key] ?></td>
                    <td><?= $percent ?>%</td>
                    <td><div class="bar" style="width: <?= $percent ?>px"></div></td>
                </tr>
            <?php endforeach; ?>
        </table>

        <p>Усього голосів: <?= $total ?></p>
    </div>

    <p class="links"><a href="index.php">Повернутися до голосування</a></p>
</body>
</html>
