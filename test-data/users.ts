export const users = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  locked: { username: 'locked_user', password: 'secret_sauce' },
} as const;

export const invalidLogins = [
  { title: 'mot de passe incorrect', username: 'standard_user', password: 'wrong', error: 'Identifiants incorrects' },
  { title: 'utilisateur inconnu', username: 'ghost_user', password: 'secret_sauce', error: 'Identifiants incorrects' },
  { title: 'compte verrouillé', username: 'locked_user', password: 'secret_sauce', error: 'Ce compte est verrouillé' },
  { title: 'champs vides', username: '', password: '', error: "Nom d'utilisateur et mot de passe requis" },
];

export const customer = { firstName: 'Aya', lastName: 'Martin', postalCode: '75011' };
