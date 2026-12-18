/*
 * Descrição: Inicializa a aplicação Angular e trata falhas ocorridas durante o bootstrap.
 * Data de alteração: 2026-12-17
 * Autor: Wilton Almeida Oliveira
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
