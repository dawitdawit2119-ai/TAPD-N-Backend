import admin from "firebase-admin";
import { ADMIN_CREDENTIALS } from "../constants";

admin.initializeApp({
  credential: admin.credential.cert(ADMIN_CREDENTIALS),
});

async function deleteUser(uid: string) {
  await admin
    .auth()
    .deleteUser(uid)
    .catch(function (error) {
      console.log("Error deleting user:", error);
    });
}

async function getAllUsers(nextPageToken?: string) {
  const listUsersResult: admin.auth.ListUsersResult | undefined = await admin
    .auth()
    .listUsers(100, nextPageToken)
    .catch(function (error) {
      console.log("Error listing users:", error);
      return undefined;
    });

  if (listUsersResult) {
    console.log(`Deleting page ${nextPageToken ?? 0}...`);

    for (let i = 0; i < listUsersResult.users.length; i++) {
      const user = listUsersResult.users[i];
      console.log(`Deleting... [${i + 1} of ${listUsersResult.users.length}]`);
      await deleteUser(user.uid);
    }
  }

  if (listUsersResult?.pageToken) {
    await getAllUsers(listUsersResult.pageToken);
  }
}

getAllUsers();
