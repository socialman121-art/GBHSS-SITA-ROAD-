import { firebaseConfig } from "./firebase-config.js";

import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";


const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);


const $ = id => document.getElementById(id);


const schemas = {

  staff: [
    ["name", "Name"],
    ["designation", "Designation"],
    ["subject", "Subject"],
    ["phone", "Phone"],
    ["photo", "Photo URL"]
  ],

  classes: [
    ["name", "Class name"],
    ["teacher", "Class teacher"],
    ["subjects", "Subjects"],
    ["room", "Room"],
    ["order", "Order"]
  ],

  notices: [
    ["title", "Title"],
    ["date", "Date"],
    ["message", "Message"],
    ["order", "Order"]
  ],

  timetable: [
    ["day", "Day"],
    ["className", "Class"],
    ["time", "Time"],
    ["subject", "Subject"],
    ["teacher", "Teacher"],
    ["order", "Order"]
  ],

  gallery: [
    ["url", "Photo URL"],
    ["caption", "Caption"],
    ["order", "Order"]
  ]

};


function showMessage(message, success = false) {

  const box = $("adminMsg");

  if (!box) return;

  box.textContent = message;

  box.className =
    "form-msg " +
    (success ? "success" : "error");

}


function escapeHTML(value) {

  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

}


function createInput(field, label, value = "") {

  if (field === "message") {

    return `
      <label>
        ${label}
        <textarea data-field="${field}">${escapeHTML(value)}</textarea>
      </label>
    `;

  }

  const type =
    field === "order"
      ? "number"
      : "text";

  return `
    <label>
      ${label}
      <input
        type="${type}"
        data-field="${field}"
        value="${escapeHTML(value)}"
      >
    </label>
  `;

}


async function loadSchoolInformation() {

  const reference =
    doc(
      db,
      "Site",
      "Gbhsssitaraod"
    );

  const snapshot =
    await getDoc(reference);

  if (!snapshot.exists()) {
    return;
  }

  const data =
    snapshot.data();

  Object.keys(data).forEach(key => {

    const field =
      $("site_" + key);

    if (field) {

      field.value =
        data[key] ?? "";

    }

  });

}


async function saveSchoolInformation(event) {

  event.preventDefault();

  const data = {};

  document
    .querySelectorAll(
      "#siteForm [id^='site_']"
    )
    .forEach(field => {

      const key =
        field.id.substring(5);

      data[key] =
        field.value.trim();

    });


  await setDoc(
    doc(
      db,
      "Site",
      "Gbhsssitaraod"
    ),
    data,
    {
      merge: true
    }
  );


  showMessage(
    "School information saved successfully.",
    true
  );

}


async function getRecords(name) {

  const snapshot =
    await getDocs(
      collection(db, name)
    );

  return snapshot.docs.map(
    document => ({
      id: document.id,
      ...document.data()
    })
  );

}


function renderRecords(name, records) {

  const container =
    $(`${name}Admin`);

  if (!container) return;

  container.innerHTML = "";


  if (records.length === 0) {

    container.innerHTML =
      "<p>No records yet.</p>";

    return;

  }


  records.forEach(record => {

    const card =
      document.createElement("div");

    card.className =
      "admin-record";

    card.dataset.id =
      record.id;


    schemas[name].forEach(
      ([field, label]) => {

        card.insertAdjacentHTML(
          "beforeend",
          createInput(
            field,
            label,
            record[field] ?? ""
          )
        );

      }
    );


    card.insertAdjacentHTML(
      "beforeend",
      `
        <div class="record-actions">

          <button
            type="button"
            class="btn save-record"
          >
            Save
          </button>

          <button
            type="button"
            class="btn danger delete-record"
          >
            Delete
          </button>

        </div>
      `
    );


    container.appendChild(card);

  });

}


async function refreshRecords(name) {

  const records =
    await getRecords(name);

  renderRecords(
    name,
    records
  );

}


async function addRecord(name) {

  const data = {};

  schemas[name].forEach(
    ([field]) => {

      if (field === "order") {

        data[field] = 0;

      } else {

        data[field] = "";

      }

    }
  );


  await addDoc(
    collection(db, name),
    data
  );


  await refreshRecords(name);


  showMessage(
    "New record added. Fill in the fields and press Save.",
    true
  );

}


async function saveRecord(
  name,
  card
) {

  const data = {};

  card
    .querySelectorAll("[data-field]")
    .forEach(field => {

      if (field.type === "number") {

        data[field.dataset.field] =
          Number(field.value || 0);

      } else {

        data[field.dataset.field] =
          field.value.trim();

      }

    });


  await updateDoc(
    doc(
      db,
      name,
      card.dataset.id
    ),
    data
  );


  showMessage(
    "Record saved successfully.",
    true
  );

}


async function deleteRecord(
  name,
  card
) {

  if (
    !confirm(
      "Are you sure you want to delete this record?"
    )
  ) {

    return;

  }


  await deleteDoc(
    doc(
      db,
      name,
      card.dataset.id
    )
  );


  card.remove();


  showMessage(
    "Record deleted.",
    true
  );

}


$("loginForm")
  ?.addEventListener(
    "submit",
    async event => {

      event.preventDefault();

      const email =
        $("loginEmail")
          .value
          .trim();

      const password =
        $("loginPassword")
          .value;


      $("loginMsg")
        .textContent =
        "Signing in...";


      try {

        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );


        $("loginMsg")
          .textContent =
          "Login successful.";

      } catch (error) {

        console.error(error);

        $("loginMsg")
          .textContent =
          "Login failed: " +
          (
            error.code ||
            error.message
          );

      }

    }
  );


$("logoutBtn")
  ?.addEventListener(
    "click",
    () => signOut(auth)
  );


$("siteForm")
  ?.addEventListener(
    "submit",
    saveSchoolInformation
  );


document.addEventListener(
  "click",
  async event => {

    const addButton =
      event.target.closest(
        "[data-add]"
      );


    if (addButton) {

      try {

        await addRecord(
          addButton.dataset.add
        );

      } catch (error) {

        console.error(error);

        showMessage(
          error.message
        );

      }

      return;

    }


    const saveButton =
      event.target.closest(
        ".save-record"
      );


    if (saveButton) {

      const card =
        saveButton.closest(
          ".admin-record"
        );

      const name =
        card.parentElement.id
          .replace("Admin", "");


      try {

        await saveRecord(
          name,
          card
        );

      } catch (error) {

        console.error(error);

        showMessage(
          error.message
        );

      }

      return;

    }


    const deleteButton =
      event.target.closest(
        ".delete-record"
      );


    if (deleteButton) {

      const card =
        deleteButton.closest(
          ".admin-record"
        );

      const name =
        card.parentElement.id
          .replace("Admin", "");


      try {

        await deleteRecord(
          name,
          card
        );

      } catch (error) {

        console.error(error);

        showMessage(
          error.message
        );

      }

    }

  }
);


onAuthStateChanged(
  auth,
  async user => {

    if (!user) {

      $("loginPanel").hidden =
        false;

      $("dashboard").hidden =
        true;

      $("logoutBtn").hidden =
        true;

      return;

    }


    $("loginPanel").hidden =
      true;

    $("dashboard").hidden =
      false;

    $("logoutBtn").hidden =
      false;


    $("signedInAs")
      .textContent =
      "Signed in as " +
      (
        user.email ||
        user.uid
      );


    try {

      await loadSchoolInformation();

      await Promise.all(
        Object.keys(schemas)
          .map(refreshRecords)
      );

    } catch (error) {

      console.error(error);

      showMessage(
        "You are logged in, but Firestore access is blocked. Check Authentication and Firestore Rules."
      );

    }

  }
);
