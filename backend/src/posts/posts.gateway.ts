import { Server } from 'socket.io';

import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';

import { Post } from '../entities/post.entity';

@WebSocketGateway({ cors: true })
export class PostsGateway {
  @WebSocketServer()
  server: Server;

  broadcastNewPost(post: Post) {
    this.server.emit('newPost', post);
  }
}
