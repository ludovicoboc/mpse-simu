-- Criação das tabelas para o projeto SimuCNU

-- Tabela de simulados
CREATE TABLE IF NOT EXISTS simulados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    subject TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'mixed')),
    time_limit INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de questões
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    simulado_id UUID NOT NULL REFERENCES simulados(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    options TEXT[] NOT NULL,
    correct_answer INTEGER NOT NULL CHECK (correct_answer >= 0),
    explanation TEXT,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    topic TEXT,
    source TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de resultados de simulados
CREATE TABLE IF NOT EXISTS simulado_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    simulado_id UUID NOT NULL REFERENCES simulados(id) ON DELETE CASCADE,
    score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
    answers INTEGER[] NOT NULL,
    time_spent INTEGER NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de planos de estudo
CREATE TABLE IF NOT EXISTS study_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    subjects TEXT[] NOT NULL,
    duration INTEGER NOT NULL,
    daily_hours INTEGER NOT NULL,
    goals TEXT[],
    milestones JSONB[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criação de índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_simulados_created_at ON simulados(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_questions_simulado_id ON questions(simulado_id);
CREATE INDEX IF NOT EXISTS idx_questions_created_at ON questions(created_at ASC);
CREATE INDEX IF NOT EXISTS idx_simulado_results_simulado_id ON simulado_results(simulado_id);
CREATE INDEX IF NOT EXISTS idx_simulado_results_completed_at ON simulado_results(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_study_plans_created_at ON study_plans(created_at DESC);

-- Criação de triggers para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Verificar se o trigger já existe antes de criar
DROP TRIGGER IF EXISTS update_simulados_updated_at ON simulados;
CREATE TRIGGER update_simulados_updated_at 
    BEFORE UPDATE ON simulados 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_study_plans_updated_at ON study_plans;
CREATE TRIGGER update_study_plans_updated_at 
    BEFORE UPDATE ON study_plans 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Políticas de segurança (Row Level Security - RLS)
-- Habilitar RLS nas tabelas
ALTER TABLE simulados ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulado_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_plans ENABLE ROW LEVEL SECURITY;

-- Políticas para permitir acesso anônimo (ajustar conforme necessário)
DROP POLICY IF EXISTS "Permitir acesso anônimo a simulados" ON simulados;
CREATE POLICY "Permitir acesso anônimo a simulados" ON simulados
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir acesso anônimo a questões" ON questions;
CREATE POLICY "Permitir acesso anônimo a questões" ON questions
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir acesso anônimo a resultados" ON simulado_results;
CREATE POLICY "Permitir acesso anônimo a resultados" ON simulado_results
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir acesso anônimo a planos de estudo" ON study_plans;
CREATE POLICY "Permitir acesso anônimo a planos de estudo" ON study_plans
    FOR SELECT USING (true);

-- Políticas para permitir inserção (ajustar conforme necessário)
DROP POLICY IF EXISTS "Permitir inserção de simulados" ON simulados;
CREATE POLICY "Permitir inserção de simulados" ON simulados
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir inserção de questões" ON questions;
CREATE POLICY "Permitir inserção de questões" ON questions
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir inserção de resultados" ON simulado_results;
CREATE POLICY "Permitir inserção de resultados" ON simulado_results
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir inserção de planos de estudo" ON study_plans;
CREATE POLICY "Permitir inserção de planos de estudo" ON study_plans
    FOR INSERT WITH CHECK (true);

-- Políticas para permitir atualização e exclusão (ajustar conforme necessário)
DROP POLICY IF EXISTS "Permitir atualização de simulados" ON simulados;
CREATE POLICY "Permitir atualização de simulados" ON simulados
    FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Permitir exclusão de simulados" ON simulados;
CREATE POLICY "Permitir exclusão de simulados" ON simulados
    FOR DELETE USING (true);

DROP POLICY IF EXISTS "Permitir atualização de questões" ON questions;
CREATE POLICY "Permitir atualização de questões" ON questions
    FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Permitir exclusão de questões" ON questions;
CREATE POLICY "Permitir exclusão de questões" ON questions
    FOR DELETE USING (true);

DROP POLICY IF EXISTS "Permitir atualização de resultados" ON simulado_results;
CREATE POLICY "Permitir atualização de resultados" ON simulado_results
    FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Permitir exclusão de resultados" ON simulado_results;
CREATE POLICY "Permitir exclusão de resultados" ON simulado_results
    FOR DELETE USING (true);

DROP POLICY IF EXISTS "Permitir atualização de planos de estudo" ON study_plans;
CREATE POLICY "Permitir atualização de planos de estudo" ON study_plans
    FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Permitir exclusão de planos de estudo" ON study_plans;
CREATE POLICY "Permitir exclusão de planos de estudo" ON study_plans
    FOR DELETE USING (true);
