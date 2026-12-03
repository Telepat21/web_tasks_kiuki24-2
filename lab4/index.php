<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Голосування</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <form class="poll" action="result.php" method="post">
        <p>Ваша улюблена мова програмування</p>

        <label><input type="radio" name="lang" value="cpp" required> C++</label><br>
        <label><input type="radio" name="lang" value="php"> PHP</label><br>
        <label><input type="radio" name="lang" value="java"> Java</label><br>

        <input type="submit" value="Vote!">
    </form>

    <p class="links"><a href="result.php">Переглянути результати</a></p>
</body>
</html>
