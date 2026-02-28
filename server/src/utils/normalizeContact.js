const normalizeContact = (value) => {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
};

module.exports = normalizeContact;
