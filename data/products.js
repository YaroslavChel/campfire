// ===== Список товарів =====
// Підключається через <script>, тому працює навіть коли відкриваєш сайт подвійним кліком (без сервера).
// oldPrice — стара ціна (якщо є, товар потрапить на сторінку знижок).
// Шляхи до картинок вказані від кореня сайту, JS сам додає "../" для сторінок у папці pages.

const PRODUCTS = [
  { id: 1,  name: "Колода гральних карт Classic", description: "Преміальна колода з 54 карт для покеру та фокусів", price: 12.99, oldPrice: null,  rating: 4.7, manufacturer: "Bicycle",   image: "assets/images/products/classic-deck.jpg" },
  { id: 2,  name: "Набір кісток D20",             description: "7 поліедричних кісток для рольових ігор",          price: 9.50,  oldPrice: 14.00, rating: 4.9, manufacturer: "Chessex",   image: "assets/images/products/d20-set.jpg" },
  { id: 3,  name: "Каркасон",                     description: "Класична гра з будівництва середньовічних міст",    price: 29.99, oldPrice: null,  rating: 4.8, manufacturer: "Hans im Glück", image: "assets/images/products/carcassonne.jpg" },
  { id: 4,  name: "Катан",                        description: "Торгуй, будуй і стань володарем острова",           price: 44.00, oldPrice: 52.00, rating: 4.8, manufacturer: "Kosmos",    image: "assets/images/products/catan.jpg" },
  { id: 5,  name: "Uno",                          description: "Швидка карткова гра для всієї родини",              price: 7.99,  oldPrice: null,  rating: 4.5, manufacturer: "Mattel",    image: "assets/images/products/uno.jpg" },
  { id: 6,  name: "Dixit",                        description: "Гра з ілюстраціями про уяву та асоціації",          price: 34.50, oldPrice: null,  rating: 4.7, manufacturer: "Libellud",  image: "assets/images/products/dixit.jpg" },
  { id: 7,  name: "Монополія",                    description: "Легендарна економічна гра для компанії",            price: 32.00, oldPrice: 39.99, rating: 4.4, manufacturer: "Hasbro",    image: "assets/images/products/monopoly.jpg" },
  { id: 8,  name: "Мафія. Подарункове видання",   description: "Гра для великої компанії з 8–20 гравців",           price: 18.90, oldPrice: null,  rating: 4.6, manufacturer: "Rozum",     image: "assets/images/products/mafia.jpg" },
  { id: 9,  name: "Pandemic",                     description: "Кооперативна гра: врятуйте світ від епідемій",      price: 39.00, oldPrice: null,  rating: 4.8, manufacturer: "Z-Man Games", image: "assets/images/products/pandemic.jpg" },
  { id: 10, name: "Шахи дерев'яні",               description: "Складана дошка з фігурами з натурального дерева",   price: 27.50, oldPrice: 33.00, rating: 4.6, manufacturer: "Wegiel",    image: "assets/images/products/chess.jpg" },
  { id: 11, name: "Колода Tarot Classic",         description: "78 карт Таро для колекціонерів",                    price: 15.99, oldPrice: null,  rating: 4.5, manufacturer: "US Games",  image: "assets/images/products/tarot.jpg" },
  { id: 12, name: "Jenga",                        description: "Вежа з блоків: хто рухнув — той програв",           price: 14.00, oldPrice: null,  rating: 4.3, manufacturer: "Hasbro",    image: "assets/images/products/jenga.jpg" }
];
