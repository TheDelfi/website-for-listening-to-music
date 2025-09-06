import { NestApplication, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as path from 'path'
import * as cookieParser from 'cookie-parser';
import { check_login } from './add_music/add_music.guard';
import { SelectionOfPerformersService } from './selection_of_performers/selection_of_performers.service';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  app.useStaticAssets(path.join(__dirname, '..', '..', 'static'),{
    prefix:'/static'
  });  
  app.setBaseViewsDir(path.join(__dirname,'..', '..', 'template'))
  app.use(cookieParser())

  const selectionService = app.get(SelectionOfPerformersService);
  app.useGlobalGuards(new check_login(selectionService))
  
  app.setViewEngine('ejs')

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();