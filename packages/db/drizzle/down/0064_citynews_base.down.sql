-- Volta a assinatura e as editorias da base original. Só com as tabelas vazias: as linhas do CityNews não passam nos CHECKs antigos.
ALTER TABLE "sector_memory" DROP CONSTRAINT "sector_memory_editoria_ck";
ALTER TABLE "articles" DROP CONSTRAINT "articles_assinatura";
ALTER TABLE "articles" ALTER COLUMN "assinatura" SET DEFAULT 'Redação Loyalty News';
ALTER TABLE "articles" ADD CONSTRAINT "articles_assinatura" CHECK ("articles"."assinatura" = 'Redação Loyalty News');
ALTER TABLE "sector_memory" ADD CONSTRAINT "sector_memory_editoria_ck" CHECK ("sector_memory"."editoria" IN ('mercado','programas','pontos','bancos','varejo','travel','tech','crm','global','regulacao'));
