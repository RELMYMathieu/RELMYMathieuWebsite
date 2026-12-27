import { defineStrings } from './define';

export const system = defineStrings({
  en: {
    'notFound.title': 'Not found',
    'notFound.error': 'bash: {path}: No such file or directory',
    'notFound.hint': "that page doesn't exist. maybe it never did.",
    'notFound.home': 'cd ~',
  },
  'fr-fr': {
    'notFound.title': 'Introuvable',
    'notFound.error': 'bash : {path} : Aucun fichier ou dossier de ce type',
    'notFound.hint': "cette page n'existe pas. elle n'a peut-être jamais existé.",
    'notFound.home': 'cd ~',
  },
});
