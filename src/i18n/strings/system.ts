import { defineStrings } from './define';

export const system = defineStrings({
  en: {
    'login.never': 'last login: never. welcome.',
    'login.back': 'last login: {date}. welcome back.',
    'login.regular': "last login: {date}. you're a regular now.",
    'notFound.title': 'Not found',
    'notFound.error': 'bash: {path}: No such file or directory',
    'notFound.hint': "that page doesn't exist. maybe it never did.",
    'notFound.home': 'cd ~',
  },
  'fr-fr': {
    'login.never': 'dernière connexion : jamais. bienvenue.',
    'login.back': 'dernière connexion : {date}. re-bienvenue.',
    'login.regular': "dernière connexion : {date}. tu es un habitué maintenant.",
    'notFound.title': 'Introuvable',
    'notFound.error': 'bash : {path} : Aucun fichier ou dossier de ce type',
    'notFound.hint': "cette page n'existe pas. elle n'a peut-être jamais existé.",
    'notFound.home': 'cd ~',
  },
});
