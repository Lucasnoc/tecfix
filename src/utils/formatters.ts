export const formatOnlyLetters = (value: string) => {
  if (!value) return '';
  return value.replace(/[^a-zA-ZÀ-ÿ\s]/g, '');
};
