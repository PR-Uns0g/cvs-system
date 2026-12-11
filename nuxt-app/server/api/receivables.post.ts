export default defineEventHandler(async (event) => {
  const user = await requireAuthenticatedUser(event);
});
