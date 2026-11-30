-- АТРИУМ: тестовый каталог. Только вымышленные имена, цены и курсы.
-- Запускается вручную в SQL Editor тестовой базы данных.
-- Этот скрипт НЕ создаёт таблиц с данными учеников или детей.
BEGIN;

CREATE TABLE IF NOT EXISTS public.atrium_demo_teachers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    price_rub INTEGER NOT NULL CHECK (price_rub >= 0),
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.atrium_demo_courses (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    grade TEXT NOT NULL,
    format TEXT NOT NULL CHECK (format IN ('Индивидуально', 'Мини-группа')),
    price_rub INTEGER NOT NULL CHECK (price_rub >= 0),
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 15 AND 240),
    teacher_id TEXT REFERENCES public.atrium_demo_teachers(id) ON DELETE SET NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.atrium_demo_teachers (id, name, subject, price_rub, description)
VALUES
  ('t1', 'Мария Соколова', 'История', 1500, 'Вымышленный преподаватель для демонстрации'),
  ('t2', 'Александр Ветров', 'Математика', 1600, 'Вымышленный преподаватель для демонстрации'),
  ('t3', 'Анна Егорова', 'Русский язык', 1400, 'Вымышленный преподаватель для демонстрации'),
  ('t4', 'Даниил Морозов', 'Обществознание', 1300, 'Вымышленный преподаватель для демонстрации')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.atrium_demo_courses
    (id, title, subject, grade, format, price_rub, duration_minutes, teacher_id, description)
VALUES
  ('c1', 'История · подготовка к ЕГЭ', 'История', '11', 'Индивидуально', 1500, 60, 't1', 'Подготовка к экзамену'),
  ('c2', 'Обществознание · подготовка к ОГЭ', 'Обществознание', '9', 'Мини-группа', 850, 70, 't4', 'Подготовка к экзамену'),
  ('c3', 'Математика · уверенный старт', 'Математика', '8', 'Индивидуально', 1600, 60, 't2', 'Школьный курс'),
  ('c4', 'Русский язык · сочинение ЕГЭ', 'Русский язык', '11', 'Мини-группа', 900, 70, 't3', 'Подготовка к сочинению'),
  ('c5', 'История России · 7–8 классы', 'История', '7–8', 'Мини-группа', 700, 60, 't1', 'История России'),
  ('c6', 'Обществознание · ЕГЭ', 'Обществознание', '11', 'Индивидуально', 1300, 60, 't4', 'Подготовка к экзамену')
ON CONFLICT (id) DO NOTHING;

COMMIT;
