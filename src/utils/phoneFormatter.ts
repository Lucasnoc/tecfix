export const formatPhone = (value: string) => {
  if (!value) return '';
  let phone = value.replace(/\D/g, '');
  if (phone.length > 11) phone = phone.slice(0, 11);
  if (phone.length > 2) phone = phone.replace(/^(\d{2})(\d)/g, '($1) $2');
  if (phone.length > 7) phone = phone.replace(/(\d)(\d{4})$/, '$1-$2');
  return phone;
};
