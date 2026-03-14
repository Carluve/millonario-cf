-- ============================================================
-- ¿Quién quiere ser Millonario? — D1 Schema + Seed Data
-- Database: millonario-quiz
-- ============================================================

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    level INTEGER NOT NULL,
    lang TEXT NOT NULL,
    question TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    plan TEXT DEFAULT 'free',
    ai_help_usage INTEGER DEFAULT 0,
    daily_ai_help_limit INTEGER DEFAULT 3,
    daily_questions_limit INTEGER DEFAULT 10,
    questions_answered INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    subscription_id TEXT,
    plan TEXT NOT NULL,
    price_monthly REAL,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Usage analytics table
CREATE TABLE IF NOT EXISTS usage_analytics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    event_type TEXT,
    event_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_lang_level ON questions(lang, level);
CREATE INDEX IF NOT EXISTS idx_lang ON questions(lang);
CREATE INDEX IF NOT EXISTS idx_user_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_user ON usage_analytics(user_id);

-- ============================================================
-- SEED DATA — Spanish (ES) - Level 1
-- ============================================================
INSERT INTO questions (level, lang, question, option_a, option_b, option_c, option_d, answer) VALUES
(1, 'es', '¿Qué es el IBAN?',
 'Un número de identificación de cuenta bancaria internacional',
 'Una tarjeta de crédito especial',
 'Un tipo de dinero digital',
 'Un impuesto bancario',
 'a'),

(1, 'es', '¿Cuál es la función principal de un banco?',
 'Guardar dinero y prestar dinero a los clientes',
 'Vender productos electrónicos',
 'Distribuir ropa',
 'Reparar coches',
 'a'),

(1, 'es', '¿Qué es el ahorro?',
 'Guardar parte del dinero para el futuro',
 'Gastar todo lo que se gana',
 'Pedir dinero prestado',
 'Invertir en acciones',
 'a'),

(1, 'es', '¿Qué es la inflación?',
 'El aumento generalizado de los precios en una economía',
 'Una bajada de los tipos de interés',
 'El crecimiento del PIB',
 'Un tipo de seguro bancario',
 'a'),

(1, 'es', '¿Qué es una hipoteca?',
 'Un préstamo para comprar un inmueble usando el propio bien como garantía',
 'Una cuenta de ahorro especial',
 'Un seguro de vida',
 'Un tipo de inversión en bolsa',
 'a');

-- ============================================================
-- SEED DATA — Spanish (ES) - Level 2
-- ============================================================
INSERT INTO questions (level, lang, question, option_a, option_b, option_c, option_d, answer) VALUES
(2, 'es', '¿Qué es el interés compuesto?',
 'Interés que se calcula sobre el capital y los intereses anteriores',
 'Un tipo de impuesto',
 'El costo de un préstamo',
 'Una inversión en bolsa',
 'a'),

(2, 'es', '¿Cuál es la diferencia entre un depósito a plazo y una cuenta corriente?',
 'El depósito a plazo genera intereses y no permite retirar dinero fácilmente',
 'No hay diferencia',
 'La cuenta corriente es más segura',
 'El depósito a plazo es más barato',
 'a'),

(2, 'es', '¿Qué es la diversificación en inversiones?',
 'Distribuir el dinero en diferentes tipos de inversiones para reducir riesgo',
 'Poner todo el dinero en una sola acción',
 'Tomar prestado para invertir más',
 'Vender todas las acciones a la vez',
 'a');

-- ============================================================
-- SEED DATA — English (EN) - Level 1
-- ============================================================
INSERT INTO questions (level, lang, question, option_a, option_b, option_c, option_d, answer) VALUES
(1, 'en', 'What is an IBAN?',
 'An international bank account identification number',
 'A special credit card',
 'A type of digital currency',
 'A bank fee',
 'a'),

(1, 'en', 'What is the main function of a bank?',
 'To store and lend money to customers',
 'To sell electronic products',
 'To distribute clothing',
 'To repair cars',
 'a'),

(1, 'en', 'What is saving?',
 'Keeping part of your money for the future',
 'Spending everything you earn',
 'Borrowing money',
 'Investing in stocks',
 'a'),

(1, 'en', 'What is inflation?',
 'A general increase in prices across an economy',
 'A drop in interest rates',
 'GDP growth',
 'A type of bank insurance',
 'a'),

(1, 'en', 'What is a mortgage?',
 'A loan to buy property, using the property itself as collateral',
 'A special savings account',
 'A type of life insurance',
 'A stock market investment',
 'a');

-- ============================================================
-- SEED DATA — English (EN) - Level 2
-- ============================================================
INSERT INTO questions (level, lang, question, option_a, option_b, option_c, option_d, answer) VALUES
(2, 'en', 'What is compound interest?',
 'Interest calculated on principal and previous interest',
 'A type of tax',
 'The cost of a loan',
 'A stock investment',
 'a'),

(2, 'en', 'What is the difference between a time deposit and a current account?',
 'Time deposit earns interest and does not allow easy withdrawals',
 'There is no difference',
 'Current account is safer',
 'Time deposit is cheaper',
 'a'),

(2, 'en', 'What is diversification in investments?',
 'Distributing money across different types of investments to reduce risk',
 'Putting all money in a single stock',
 'Borrowing to invest more',
 'Selling all stocks at once',
 'a');

-- ============================================================
-- SEED DATA — Catalan (CA) - Level 1
-- ============================================================
INSERT INTO questions (level, lang, question, option_a, option_b, option_c, option_d, answer) VALUES
(1, 'ca', "Què és l'IBAN?",
 'Un número d''identificació de compte bancari internacional',
 'Una targeta de crèdit especial',
 'Un tipus de diners digital',
 'Un impost bancari',
 'a'),

(1, 'ca', 'Quina és la funció principal d''un banc?',
 'Guardar diners i prestar diners als clients',
 'Vendre productes electrònics',
 'Distribuir roba',
 'Reparar cotxes',
 'a'),

(1, 'ca', "Què és l'estalvi?",
 'Guardar part dels diners per al futur',
 'Gastar tot el que es guanya',
 'Demanar diners prestats',
 'Invertir en accions',
 'a');

-- ============================================================
-- SEED DATA — Catalan (CA) - Level 2
-- ============================================================
INSERT INTO questions (level, lang, question, option_a, option_b, option_c, option_d, answer) VALUES
(2, 'ca', "Què és l'interès compost?",
 'Interès que es calcula sobre el capital i els interessos anteriors',
 'Un tipus d''impost',
 'El cost d''un préstec',
 'Una inversió en borsa',
 'a'),

(2, 'ca', "Quina és la diferència entre un dipòsit a termini i un compte corrent?",
 'El dipòsit a termini genera interessos i no permet retirar diners fàcilment',
 'No hi ha diferència',
 'El compte corrent és més segur',
 'El dipòsit a termini és més barat',
 'a'),

(2, 'ca', "Què és la diversificació en inversions?",
 'Distribuir els diners en diferents tipus d''inversions per reduir el risc',
 'Posar tots els diners en una sola acció',
 'Demanar préstecs per invertir més',
 'Vendre totes les accions alhora',
 'a');
