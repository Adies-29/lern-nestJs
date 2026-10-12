import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BooksModule } from './books/books.module.js';
import { AuthModule } from './auth/auth.module.js';
import { SimpleLoggerMiddleware } from './midlewares/simple-logger/simple-logger.middleware.js';

@Module({
  imports: [BooksModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    //contoh penggunaan middleware
    consumer.apply(SimpleLoggerMiddleware).forRoutes('*');
  }
}
