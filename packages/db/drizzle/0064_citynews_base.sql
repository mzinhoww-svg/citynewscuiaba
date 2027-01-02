ALTER TABLE "articles" DROP CONSTRAINT "articles_assinatura";--> statement-breakpoint
ALTER TABLE "sector_memory" DROP CONSTRAINT "sector_memory_editoria_ck";--> statement-breakpoint
ALTER TABLE "articles" ALTER COLUMN "assinatura" SET DEFAULT 'Redação CityNews';--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_assinatura" CHECK ("articles"."assinatura" = 'Redação CityNews');--> statement-breakpoint
ALTER TABLE "sector_memory" ADD CONSTRAINT "sector_memory_editoria_ck" CHECK ("sector_memory"."editoria" IN ('cuiaba','interior','politica','policia','justica','economia','agro','meio-ambiente','servicos','esportes','cultura','brasil'));