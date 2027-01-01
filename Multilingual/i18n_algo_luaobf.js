/* ============================================================
 * LsCT · Laevatain_sky's Cryptography Toolbox
 * Copyright (C) 2026 Laevatain_sky (Laevatian); AI-assisted development.
 *
 * This file is part of LsCT and is licensed under the
 * GNU Affero General Public License, version 3 (AGPL-3.0) ONLY.
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of version 3 of the GNU Affero General Public License
 * as published by the Free Software Foundation.
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * Network use (AGPL-3.0 Section 13): if you modify this program and let
 * users interact with it over a network, you must offer them the
 * Corresponding Source of your modified version.
 *
 * The full text of AGPL-3.0 is in the LICENSE file at the project root.
 * No commercial dual-license is offered at present; see README.md.
 * Third-party components keep their own licenses: see
 * THIRD_PARTY_NOTICES.md.
 * ============================================================ */

/* i18n_algo_luaobf.js —— Lua 混淆三档条目说明的多语言翻译
 * 顺序为 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 * zh-CN 由生成脚本从 crypto_luaobf.js 的 info 原文自动提取，不手抄。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "lua-obf-lite": [
      "Lua 源码词法压缩（不改标识符、不重组控制流，语义等价）：删除行注释与长注释、折叠空白、把全部字符串常量重编码为定长三位 \\ddd 转义、把十进制整数改写为 0x 十六进制。输入按字节处理，GBK/Latin-1 源文件也逐字节保真。输出文件最前面固定两行 LsCT 署名注释；源文件自带的 UTF-8 BOM 或 #! shebang 会保留在署名之前，以免破坏可执行性。这是可读性混淆，不是加密：字符串常量仍完整留在文件里。",
      "Lua 原始碼詞法壓縮（不改識別字、不重組控制流程，語意等價）：刪除行註解與長註解、折疊空白、把全部字串常數重新編碼為定長三位 \\ddd 逸出、把十進位整數改寫為 0x 十六進位。輸入按位元組處理，GBK/Latin-1 原始檔也逐位元組保真。輸出檔案最前面固定兩行 LsCT 署名註解；原始檔自帶的 UTF-8 BOM 或 #! shebang 會保留在署名之前，以免破壞可執行性。這是可讀性混淆，不是加密：字串常數仍完整留在檔案裡。",
      "Lua source lexical compaction (no identifier renaming, no control-flow restructuring, semantically equivalent): strips line and long comments, folds whitespace, re-encodes every string constant as fixed-width three-digit \\ddd escapes, and rewrites decimal integers as 0x hexadecimal. Input is processed byte by byte, so GBK/Latin-1 sources are preserved exactly. The output file starts with two fixed LsCT attribution comment lines; an existing UTF-8 BOM or #! shebang is kept before them so the file stays executable. This is readability obfuscation, not encryption: string constants remain fully present in the file.",
      "Lua ソースの語彙圧縮（識別子の変更や制御フローの再構成は行わず、意味は等価）：行コメントと長コメントを削除し、空白を折りたたみ、すべての文字列定数を固定 3 桁の \\ddd エスケープに再符号化し、10 進整数を 0x 16 進表記に書き換えます。入力はバイト単位で処理するため、GBK/Latin-1 のソースもバイト単位で保存されます。出力ファイルの先頭に LsCT 署名コメント 2 行を固定挿入し、元ファイルの UTF-8 BOM や #! shebang はその前に残して実行可能性を保ちます。これは可読性の難読化であり暗号化ではありません。文字列定数はそのままファイルに残ります。",
      "Lua 소스 어휘 압축(식별자 변경이나 제어 흐름 재구성 없이 의미 동등): 줄 주석과 긴 주석을 제거하고 공백을 접으며, 모든 문자열 상수를 고정 3자리 \\ddd 이스케이프로 재인코딩하고 10진 정수를 0x 16진수로 다시 씁니다. 입력을 바이트 단위로 처리하므로 GBK/Latin-1 소스도 바이트 단위로 보존됩니다. 출력 파일 맨 앞에 LsCT 서명 주석 두 줄을 고정 삽입하며, 원본의 UTF-8 BOM이나 #! shebang은 실행 가능성을 위해 그 앞에 유지됩니다. 이는 가독성 난독화이며 암호화가 아닙니다. 문자열 상수는 파일에 그대로 남습니다.",
      "Compactage lexical de sources Lua (sans renommage d’identifiants ni restructuration du flot de contrôle, sémantiquement équivalent) : suppression des commentaires de ligne et longs, repli des espaces, réencodage de toutes les constantes chaîne en échappements \\ddd de trois chiffres, et réécriture des entiers décimaux en hexadécimal 0x. L’entrée est traitée octet par octet, donc les sources GBK/Latin-1 sont préservées exactement. Le fichier de sortie commence par deux lignes de commentaire d’attribution LsCT ; un BOM UTF-8 ou un #! shebang existant est conservé avant elles pour garder le fichier exécutable. C’est une obfuscation de lisibilité, pas un chiffrement : les constantes chaîne restent entièrement présentes.",
      "Lexikalische Kompaktierung von Lua-Quelltext (keine Umbenennung von Bezeichnern, keine Umstrukturierung des Kontrollflusses, semantisch äquivalent): entfernt Zeilen- und Long-Kommentare, faltet Leerraum, kodiert jede Zeichenkettenkonstante als fest dreistellige \\ddd-Escapes neu und schreibt Dezimalzahlen als 0x-Hexadezimalzahlen. Die Eingabe wird byteweise verarbeitet, daher bleiben GBK/Latin-1-Quellen exakt erhalten. Die Ausgabedatei beginnt mit zwei festen LsCT-Attributionszeilen; ein vorhandenes UTF-8-BOM oder #! shebang bleibt davor, damit die Datei ausführbar bleibt. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung: Zeichenkettenkonstanten bleiben vollständig erhalten.",
      "Лексическое уплотнение Lua-исходника (без переименования идентификаторов и без перестройки потока управления, семантически эквивалентно): удаляет строчные и длинные комментарии, сворачивает пробелы, перекодирует все строковые константы в трёхзначные \\ddd-escape-последовательности и переписывает десятичные целые в 0x-шестнадцатеричные. Вход обрабатывается побайтно, поэтому источники в GBK/Latin-1 сохраняются точно. Выходной файл начинается с двух фиксированных строк атрибуции LsCT; имеющийся UTF-8 BOM или #! shebang остаётся перед ними, чтобы файл был исполняемым. Это обфускация читаемости, а не шифрование: строковые константы полностью остаются в файле."
    ],
    "lua-obf-rename": [
      "在词法压缩的基础上做局部标识符重命名。只改由 local 引入、且能确定全文所有出现都指向该局部的名字；声明之前出现过、作为表字段（. / : 之后）、与声明同行且等号右侧又出现（local x = x）、以及标准库与 _G 成员一律跳过——宁可少改，绝不改坏。函数形参、全局名、表字段名保持原样。验收以 fengari（独立 Lua 5.3 VM）实跑比对混淆前后的输出流，含闭包、表字段、local x = x 等边界样本。输出文件最前面固定两行 LsCT 署名注释。",
      "在詞法壓縮的基礎上做局部識別字重新命名。只改由 local 引入、且能確定全文所有出現都指向該局部的名字；宣告之前出現過、作為表欄位（. / : 之後）、與宣告同行且等號右側又出現（local x = x）、以及標準函式庫與 _G 成員一律跳過——寧可少改，絕不改壞。函式參數、全域名、表欄位名保持原樣。驗收以 fengari（獨立 Lua 5.3 VM）實跑比對混淆前後的輸出流，含閉包、表欄位、local x = x 等邊界樣本。輸出檔案最前面固定兩行 LsCT 署名註解。",
      "Adds local-identifier renaming on top of lexical compaction. Only names introduced by local whose every occurrence can be proven to refer to that local are changed; names appearing before the declaration, used as table fields (after . or :), appearing again on the right-hand side of = on the declaration line (local x = x), and standard-library or _G members are all skipped — better to rename too little than to break code. Function parameters, global names and table field names stay untouched. Verification runs the original and obfuscated scripts in fengari (an independent Lua 5.3 VM) and compares output streams, including closures, table fields and the local x = x edge case. The output file starts with two fixed LsCT attribution comment lines.",
      "語彙圧縮に加えてローカル識別子の改名を行います。local で導入され、全文のすべての出現がそのローカルを指すと確認できる名前だけを変更します。宣言前に出現する、テーブル項目として使われる（. / : の後）、宣言と同じ行の = 右辺に再度現れる（local x = x）、標準ライブラリや _G のメンバーはすべて除外します。壊すよりは改名が少ない方がましです。関数の仮引数、グローバル名、テーブル項目名はそのままです。検証は fengari（独立した Lua 5.3 VM）で難読化前後を実走して出力を比較し、クロージャ、テーブル項目、local x = x などの境界ケースを含みます。出力ファイルの先頭に LsCT 署名コメント 2 行を固定挿入します。",
      "어휘 압축 위에 지역 식별자 이름 변경을 추가합니다. local로 도입되었고 모든 출현이 그 지역 변수를 가리킨다고 확정할 수 있는 이름만 변경합니다. 선언 전에 등장하거나, 테이블 필드(. / : 뒤), 선언과 같은 줄의 = 오른쪽에 다시 등장하거나(local x = x), 표준 라이브러리 및 _G 멤버인 경우 모두 건너뜁니다. 덜 바꾸는 편이 코드를 망가뜨리는 것보다 낫습니다. 함수 매개변수, 전역 이름, 테이블 필드 이름은 그대로 유지됩니다. 검증은 fengari(독립 Lua 5.3 VM)에서 난독화 전후를 실행해 출력 흐름을 비교하며, 클로저·테이블 필드·local x = x 등의 경계 사례를 포함합니다. 출력 파일 맨 앞에 LsCT 서명 주석 두 줄을 고정 삽입합니다.",
      "Ajoute le renommage des identifiants locaux au compactage lexical. Seuls les noms introduits par local dont toutes les occurrences désignent ce local sont modifiés ; sont exclus les noms présents avant la déclaration, utilisés comme champs de table (après . ou :), réapparaissant à droite du = sur la ligne de déclaration (local x = x), ainsi que les membres de la bibliothèque standard et de _G — mieux vaut renommer trop peu que casser le code. Les paramètres de fonction, les noms globaux et les champs de table restent inchangés. La validation exécute le script original et le script obscurci dans fengari (VM Lua 5.3 indépendante) et compare les flux de sortie, avec des cas limites : fermetures, champs de table, local x = x. Le fichier de sortie commence par deux lignes de commentaire d’attribution LsCT.",
      "Ergänzt zur lexikalischen Kompaktierung die Umbenennung lokaler Bezeichner. Es werden nur Namen geändert, die durch local eingeführt wurden und bei denen jede Verwendung nachweislich auf dieses Lokal verweist; ausgeschlossen sind Namen vor der Deklaration, Tabellenfelder (nach . oder :), erneutes Auftreten rechts vom = in der Deklarationszeile (local x = x) sowie Mitglieder der Standardbibliothek und von _G — lieber zu wenig umbenennen als Code zerstören. Funktionsparameter, globale Namen und Tabellenfeldnamen bleiben unverändert. Die Prüfung führt Original und obfuskiertes Skript in fengari (einer unabhängigen Lua-5.3-VM) aus und vergleicht die Ausgabeströme, einschließlich Closures, Tabellenfeldern und dem Grenzfall local x = x. Die Ausgabedatei beginnt mit zwei festen LsCT-Attributionszeilen.",
      "Добавляет к лексическому уплотнению переименование локальных идентификаторов. Изменяются только имена, введённые через local, у которых каждое вхождение доказуемо относится к этому локальному имени; пропускаются имена до объявления, поля таблиц (после . или :), повторное появление справа от = в строке объявления (local x = x), а также члены стандартной библиотеки и _G — лучше переименовать меньше, чем сломать код. Параметры функций, глобальные имена и поля таблиц остаются без изменений. Проверка запускает исходный и обфускированный сценарии в fengari (независимая VM Lua 5.3) и сравнивает потоки вывода, включая замыкания, поля таблиц и граничный случай local x = x. Выходной файл начинается с двух фиксированных строк атрибуции LsCT."
    ],
    "lua-obf-pack": [
      "在局部重命名的基础上把整个代码块封进一个 \\ddd 字符串，运行期用 (loadstring or load) 还原执行，覆盖 Lua 5.1 与 5.2+；外层传 ... 以保住源脚本的 vararg 用法。混淆后源码在文件里只剩一行长字符串，阅读成本最高。注意：若宿主沙箱禁用了 load / loadstring（部分游戏 Lua 环境），此档无法运行，请改用前两档；行号与调试信息也会变化。输出文件最前面固定两行 LsCT 署名注释，BOM / shebang 仍保留在最前。",
      "在局部重新命名的基礎上把整個程式碼區塊封進一個 \\ddd 字串，執行期用 (loadstring or load) 還原執行，覆蓋 Lua 5.1 與 5.2+；外層傳 ... 以保住原始腳本的 vararg 用法。混淆後原始碼在檔案裡只剩一行長字串，閱讀成本最高。注意：若宿主沙箱禁用了 load / loadstring（部分遊戲 Lua 環境），此檔無法執行，請改用前兩檔；行號與除錯資訊也會變化。輸出檔案最前面固定兩行 LsCT 署名註解，BOM / shebang 仍保留在最前。",
      "On top of local renaming, wraps the whole code block into a single \\ddd string and restores it at runtime with (loadstring or load), covering Lua 5.1 and 5.2+; the outer chunk passes ... so vararg usage in the original script survives. After obfuscation the source is reduced to one long string line, giving the highest reading cost. Note: if the host sandbox disables load / loadstring (some game Lua environments), this variant cannot run — use the first two instead; line numbers and debug information also change. The output file starts with two fixed LsCT attribution comment lines, with any BOM / shebang still kept before them.",
      "局部改名の上でコードブロック全体を単一の \\ddd 文字列に封入し、実行時に (loadstring or load) で復元して実行します。Lua 5.1 と 5.2+ の両方に対応し、外側のチャンクが ... を渡すため元スクリプトの可変長引数の用法が保たれます。難読化後はソースが 1 行の長い文字列だけになり、読解コストが最も高くなります。注意: ホストのサンドボックスが load / loadstring を無効化している場合（一部のゲーム Lua 環境）はこの段階では実行できないため前の 2 段階を使用してください。行番号とデバッグ情報も変化します。出力ファイルの先頭に LsCT 署名コメント 2 行を固定挿入し、BOM / shebang はその前に残します。",
      "지역 이름 변경 위에 전체 코드 블록을 단일 \\ddd 문자열로 감싸고, 실행 시 (loadstring or load)로 복원해 실행합니다. Lua 5.1과 5.2+를 모두 지원하며, 바깥 청크가 ... 를 전달하므로 원본 스크립트의 가변 인자 사용이 유지됩니다. 난독화 후 소스는 한 줄의 긴 문자열만 남아 읽기 비용이 가장 큽니다. 주의: 호스트 샌드박스가 load / loadstring을 막은 경우(일부 게임 Lua 환경) 이 등급은 실행할 수 없으므로 앞의 두 등급을 사용하세요. 줄 번호와 디버그 정보도 달라집니다. 출력 파일 맨 앞에 LsCT 서명 주석 두 줄을 고정 삽입하며, BOM / shebang은 그 앞에 유지됩니다.",
      "Au-dessus du renommage local, enveloppe tout le bloc de code dans une unique chaîne \\ddd et le restaure à l’exécution via (loadstring or load), couvrant Lua 5.1 et 5.2+ ; le chunk externe passe ... pour préserver l’usage vararg du script d’origine. Après obfuscation, la source se réduit à une seule longue ligne de chaîne, d’où le coût de lecture le plus élevé. Attention : si le bac à sable hôte désactive load / loadstring (certains environnements Lua de jeux), cette variante ne peut pas s’exécuter — utilisez les deux premières ; les numéros de ligne et les informations de débogage changent également. Le fichier de sortie commence par deux lignes de commentaire d’attribution LsCT, le BOM / shebang restant avant elles.",
      "Zusätzlich zur lokalen Umbenennung wird der gesamte Codeblock in eine einzige \\ddd-Zeichenkette gepackt und zur Laufzeit mit (loadstring or load) wiederhergestellt; damit werden Lua 5.1 und 5.2+ abgedeckt. Der äußere Chunk übergibt ..., damit die Vararg-Verwendung des Originals erhalten bleibt. Nach der Obfuskierung bleibt nur eine lange Zeichenketten-Zeile übrig — der höchste Leseaufwand. Hinweis: deaktiviert die Host-Sandbox load / loadstring (manche Lua-Umgebungen in Spielen), kann diese Variante nicht laufen — dann die ersten beiden verwenden; Zeilennummern und Debug-Informationen ändern sich ebenfalls. Die Ausgabedatei beginnt mit zwei festen LsCT-Attributionszeilen; BOM / shebang bleiben davor.",
      "Поверх переименования локальных имён упаковывает весь блок кода в одну \\ddd-строку и восстанавливает его во время выполнения через (loadstring or load), покрывая Lua 5.1 и 5.2+; внешний чанк передаёт ..., чтобы сохранить использование vararg в исходном сценарии. После обфускации исходник превращается в одну длинную строку — максимальная стоимость чтения. Внимание: если песочница хоста отключила load / loadstring (некоторые игровые Lua-среды), этот вариант не запустится — используйте первые два; также меняются номера строк и отладочная информация. Выходной файл начинается с двух фиксированных строк атрибуции LsCT, BOM / shebang остаются перед ними."
    ]
  };

  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
