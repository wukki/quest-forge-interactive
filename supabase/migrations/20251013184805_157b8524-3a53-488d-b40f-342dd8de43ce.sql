-- Add input-based choice support to choices table
ALTER TABLE public.choices 
ADD COLUMN input_required boolean DEFAULT false,
ADD COLUMN expected_input text;

COMMENT ON COLUMN public.choices.input_required IS 'Whether this choice requires user text input';
COMMENT ON COLUMN public.choices.expected_input IS 'Expected input value(s) for validation, comma-separated for multiple valid answers';