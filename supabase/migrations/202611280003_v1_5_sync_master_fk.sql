-- ============================================================================
-- SehatIn v1.5 Migration (Part 1):
--   Sinkronisasi Foreign Key & Trigger otomatis antara
--   public.classes, public.dorm_rooms, dan public.students
-- ============================================================================

-- 1. Trigger BEFORE INSERT/UPDATE pada public.students untuk menjaga konsistensi FK <-> teks
CREATE OR REPLACE FUNCTION public.sync_student_master_refs()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_class_name text;
  v_class_id uuid;
  v_dorm_name text;
  v_dorm_id uuid;
BEGIN
  -- Sinkronisasi Kelas
  IF NEW.class_id IS NOT NULL THEN
    SELECT name INTO v_class_name FROM public.classes WHERE id = NEW.class_id;
    IF v_class_name IS NOT NULL THEN
      NEW.class_name := v_class_name;
    END IF;
  ELSIF NEW.class_name IS NOT NULL AND trim(NEW.class_name) <> '' THEN
    SELECT id INTO v_class_id FROM public.classes WHERE name = trim(NEW.class_name) LIMIT 1;
    IF v_class_id IS NOT NULL THEN
      NEW.class_id := v_class_id;
      NEW.class_name := trim(NEW.class_name);
    END IF;
  END IF;

  -- Sinkronisasi Kamar Asrama
  IF NEW.dorm_room_id IS NOT NULL THEN
    SELECT name INTO v_dorm_name FROM public.dorm_rooms WHERE id = NEW.dorm_room_id;
    IF v_dorm_name IS NOT NULL THEN
      NEW.dorm_room := v_dorm_name;
    END IF;
  ELSIF NEW.dorm_room IS NOT NULL AND trim(NEW.dorm_room) <> '' THEN
    SELECT id INTO v_dorm_id FROM public.dorm_rooms WHERE name = trim(NEW.dorm_room) LIMIT 1;
    IF v_dorm_id IS NOT NULL THEN
      NEW.dorm_room_id := v_dorm_id;
      NEW.dorm_room := trim(NEW.dorm_room);
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_student_master_refs ON public.students;
CREATE TRIGGER trg_sync_student_master_refs
  BEFORE INSERT OR UPDATE ON public.students
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_student_master_refs();

-- 2. Trigger AFTER UPDATE pada public.classes agar rename kelas otomatis update students.class_name
CREATE OR REPLACE FUNCTION public.propagate_class_name_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.name IS DISTINCT FROM OLD.name THEN
    UPDATE public.students
    SET class_name = NEW.name
    WHERE class_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_propagate_class_name_update ON public.classes;
CREATE TRIGGER trg_propagate_class_name_update
  AFTER UPDATE OF name ON public.classes
  FOR EACH ROW
  EXECUTE FUNCTION public.propagate_class_name_update();

-- 3. Trigger AFTER UPDATE pada public.dorm_rooms agar rename kamar otomatis update students.dorm_room
CREATE OR REPLACE FUNCTION public.propagate_dorm_name_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.name IS DISTINCT FROM OLD.name THEN
    UPDATE public.students
    SET dorm_room = NEW.name
    WHERE dorm_room_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_propagate_dorm_name_update ON public.dorm_rooms;
CREATE TRIGGER trg_propagate_dorm_name_update
  AFTER UPDATE OF name ON public.dorm_rooms
  FOR EACH ROW
  EXECUTE FUNCTION public.propagate_dorm_name_update();
