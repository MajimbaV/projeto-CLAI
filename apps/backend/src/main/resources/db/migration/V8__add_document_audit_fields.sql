ALTER TABLE public.estudo_de_caso
    ADD COLUMN created_by uuid,
    ADD COLUMN updated_by uuid,
    ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMPTZ;

ALTER TABLE public.plano_acao
    ADD COLUMN created_by uuid,
    ADD COLUMN updated_by uuid,
    ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMPTZ;

ALTER TABLE public.pei
    ADD COLUMN created_by uuid,
    ADD COLUMN updated_by uuid,
    ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMPTZ;

ALTER TABLE public.pea
    ADD COLUMN created_by uuid,
    ADD COLUMN updated_by uuid,
    ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMPTZ;

ALTER TABLE public.rai
    ADD COLUMN created_by uuid,
    ADD COLUMN updated_by uuid,
    ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN updated_at TIMESTAMPTZ;

ALTER TABLE public.estudo_de_caso
    ADD CONSTRAINT fk_estudo_created_by FOREIGN KEY (created_by) REFERENCES public.usuario(id),
    ADD CONSTRAINT fk_estudo_updated_by FOREIGN KEY (updated_by) REFERENCES public.usuario(id);

ALTER TABLE public.plano_acao
    ADD CONSTRAINT fk_plano_created_by FOREIGN KEY (created_by) REFERENCES public.usuario(id),
    ADD CONSTRAINT fk_plano_updated_by FOREIGN KEY (updated_by) REFERENCES public.usuario(id);

ALTER TABLE public.pei
    ADD CONSTRAINT fk_pei_created_by FOREIGN KEY (created_by) REFERENCES public.usuario(id),
    ADD CONSTRAINT fk_pei_updated_by FOREIGN KEY (updated_by) REFERENCES public.usuario(id);

ALTER TABLE public.pea
    ADD CONSTRAINT fk_pea_created_by FOREIGN KEY (created_by) REFERENCES public.usuario(id),
    ADD CONSTRAINT fk_pea_updated_by FOREIGN KEY (updated_by) REFERENCES public.usuario(id);

ALTER TABLE public.rai
    ADD CONSTRAINT fk_rai_created_by FOREIGN KEY (created_by) REFERENCES public.usuario(id),
    ADD CONSTRAINT fk_rai_updated_by FOREIGN KEY (updated_by) REFERENCES public.usuario(id);
