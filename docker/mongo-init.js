// Runs only when MongoDB initializes an empty data volume.
const appDatabase = db.getSiblingDB('comp3123_assignment2');
appDatabase.createUser({
  user: process.env.MONGO_APP_USERNAME,
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: 'comp3123_assignment2' }]
});
