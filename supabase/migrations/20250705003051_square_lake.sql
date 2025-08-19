/*
  # Adicionar campo event_image à tabela tickets

  1. Alterações
    - Adicionar coluna `event_image` (text, nullable) para armazenar URL da imagem do evento
    - Adicionar coluna `doors_open` (text, nullable) para horário de abertura dos portões

  2. Índices
    - Manter índices existentes
*/

DO $$
BEGIN
  -- Adicionar coluna event_image se não existir
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tickets' AND column_name = 'event_image'
  ) THEN
    ALTER TABLE tickets ADD COLUMN event_image text;
  END IF;
  
  -- Adicionar coluna doors_open se não existir
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tickets' AND column_name = 'doors_open'
  ) THEN
    ALTER TABLE tickets ADD COLUMN doors_open text DEFAULT '19:00';
  END IF;
END $$;