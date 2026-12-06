// user_allergies — the allergy names a user has declared.
const { client, inTx } = require('./_helpers');

/** Allergy names in the order they were saved. */
async function listNames(userId, tx) {
  const rows = await client(tx).user_allergies.findMany({
    where: { user_id: userId }, select: { allergy_name: true }, orderBy: { id: 'asc' },
  });
  return rows.map((r) => r.allergy_name);
}

/** Replace the user's whole list (empty array clears it) atomically. */
async function replaceAll(userId, names, tx) {
  await inTx(tx, async (t) => {
    await t.user_allergies.deleteMany({ where: { user_id: userId } });
    if (names.length) {
      await t.user_allergies.createMany({ data: names.map((allergy_name) => ({ user_id: userId, allergy_name })) });
    }
  });
}

module.exports = { listNames, replaceAll };
