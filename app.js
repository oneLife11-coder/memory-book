// =========================================================
// MEMORY BOOK CREATOR
// BUILDER + INDEXEDDB + PREVIEW + FLATTENED PRINT
// =========================================================


// =========================================================
// DATABASE
// =========================================================

const DATABASE_NAME =
  "MemoryBookCreator";

const DATABASE_VERSION =
  1;

const STORE_NAME =
  "projects";

const PROJECT_KEY =
  "current-project";


// =========================================================
// A4 RENDER SIZE
// =========================================================

const PAGE_WIDTH =
  1240;

const PAGE_HEIGHT =
  1754;


// =========================================================
// THEMES
// =========================================================

const THEMES = {

  classic: {

    background:
      "#fcf9f1",

    text:
      "#292016",

    muted:
      "#806f59",

    gold:
      "#a97d32",

    lightGold:
      "#d6b76d",

    photoBackground:
      "#eee6d8"

  },


  modern: {

    background:
      "#fffefa",

    text:
      "#181511",

    muted:
      "#736959",

    gold:
      "#b18a46",

    lightGold:
      "#ddc88f",

    photoBackground:
      "#f2eee6"

  },


  dark: {

    background:
      "#181510",

    text:
      "#f5eddd",

    muted:
      "#c2aa82",

    gold:
      "#c29a50",

    lightGold:
      "#8b6a32",

    photoBackground:
      "#24201a"

  },


  romantic: {

    background:
      "#fff8f5",

    text:
      "#3a2725",

    muted:
      "#8d6863",

    gold:
      "#b08273",

    lightGold:
      "#dab8aa",

    photoBackground:
      "#f5e9e4"

  }

};


// =========================================================
// PAGE LAYOUTS
// =========================================================

const LAYOUTS = {

  single: {

    count:
      1,

    label:
      "Single photo"

  },


  full: {

    count:
      1,

    label:
      "Full-page photo"

  },


  "two-horizontal": {

    count:
      2,

    label:
      "2 photos side-by-side"

  },


  "two-vertical": {

    count:
      2,

    label:
      "2 photos stacked"

  },


  "three-featured": {

    count:
      3,

    label:
      "3 photos featured"

  },


  "four-grid": {

    count:
      4,

    label:
      "4-photo grid"

  },


  scrapbook: {

    count:
      3,

    label:
      "Scrapbook"

  }

};


// =========================================================
// STATE
// =========================================================

let project =
  null;

let autosaveTimer =
  null;

let objectUrls =
  new Map();


// =========================================================
// ELEMENTS
// =========================================================

const $ =
  function(id) {

    return document.getElementById(
      id
    );

  };


const topStatus =
  $("topStatus");

const homeScreen =
  $("homeScreen");

const builderScreen =
  $("builderScreen");

const previewScreen =
  $("previewScreen");

const homeBtn =
  $("homeBtn");

const newAlbumBtn =
  $("newAlbumBtn");

const continueAlbumBtn =
  $("continueAlbumBtn");

const printSavedAlbumBtn =
  $("printSavedAlbumBtn");

const savedAlbumInfo =
  $("savedAlbumInfo");


const bookTitleInput =
  $("bookTitleInput");

const themeSelect =
  $("themeSelect");

const pageNumbersInput =
  $("pageNumbersInput");

const coverEnabledInput =
  $("coverEnabledInput");

const coverStyleSelect =
  $("coverStyleSelect");

const coverTitleInput =
  $("coverTitleInput");

const coverSubtitleInput =
  $("coverSubtitleInput");

const coverDateInput =
  $("coverDateInput");

const coverPhotoSelect =
  $("coverPhotoSelect");


const photoInput =
  $("photoInput");

const photoList =
  $("photoList");

const emptyPhotos =
  $("emptyPhotos");

const photoCountText =
  $("photoCountText");

const pageCountText =
  $("pageCountText");

const saveStateText =
  $("saveStateText");


const saveAlbumBtn =
  $("saveAlbumBtn");

const previewAlbumBtn =
  $("previewAlbumBtn");

const preparePrintFromBuilderBtn =
  $("preparePrintFromBuilderBtn");


const previewTitle =
  $("previewTitle");

const previewProgress =
  $("previewProgress");

const previewProgressText =
  $("previewProgressText");

const previewBook =
  $("previewBook");

const backToBuilderBtn =
  $("backToBuilderBtn");

const previewToPrintBtn =
  $("previewToPrintBtn");


const progressCard =
  $("progressCard");

const progressText =
  $("progressText");

const progressBar =
  $("progressBar");

const progressPercent =
  $("progressPercent");

const printReadyCard =
  $("printReadyCard");

const printReadySummary =
  $("printReadySummary");

const openPrintBtn =
  $("openPrintBtn");

const returnToBuilderBtn =
  $("returnToBuilderBtn");

const errorCard =
  $("errorCard");

const errorText =
  $("errorText");

const errorBackBtn =
  $("errorBackBtn");

const flatBook =
  $("flatBook");


// =========================================================
// ID
// =========================================================

function newId() {

  if (
    window.crypto &&
    crypto.randomUUID
  ) {

    return crypto.randomUUID();

  }


  return (
    "photo-" +
    Date.now() +
    "-" +
    Math.random()
      .toString(16)
      .slice(2)
  );

}


// =========================================================
// INDEXEDDB
// =========================================================

function openDatabase() {

  return new Promise(

    function(resolve, reject) {


      const request =
        indexedDB.open(
          DATABASE_NAME,
          DATABASE_VERSION
        );


      request.onsuccess =
        function() {

          resolve(
            request.result
          );

        };


      request.onerror =
        function() {

          reject(
            request.error
          );

        };


      request.onupgradeneeded =
        function(event) {

          const database =
            event.target.result;


          if (
            !database
              .objectStoreNames
              .contains(
                STORE_NAME
              )
          ) {

            database.createObjectStore(
              STORE_NAME
            );

          }

        };

    }

  );

}



async function loadSavedProject() {

  const database =
    await openDatabase();


  try {

    const transaction =
      database.transaction(
        STORE_NAME,
        "readonly"
      );


    const request =
      transaction
        .objectStore(
          STORE_NAME
        )
        .get(
          PROJECT_KEY
        );


    return await new Promise(

      function(resolve, reject) {


        request.onsuccess =
          function() {

            resolve(
              request.result ||
              null
            );

          };


        request.onerror =
          function() {

            reject(
              request.error
            );

          };

      }

    );

  }


  finally {

    database.close();

  }

}



async function saveProject() {

  if (!project) {

    return;

  }


  project.updatedAt =
    new Date()
      .toISOString();


  const database =
    await openDatabase();


  try {

    const transaction =
      database.transaction(
        STORE_NAME,
        "readwrite"
      );


    transaction
      .objectStore(
        STORE_NAME
      )
      .put(
        project,
        PROJECT_KEY
      );


    await new Promise(

      function(resolve, reject) {


        transaction.oncomplete =
          resolve;


        transaction.onerror =
          function() {

            reject(
              transaction.error
            );

          };


        transaction.onabort =
          function() {

            reject(
              transaction.error
            );

          };

      }

    );


    saveStateText.textContent =
      "Saved";


    topStatus.textContent =
      "Album saved";

  }


  finally {

    database.close();

  }

}



function scheduleAutosave() {

  if (!project) {

    return;

  }


  saveStateText.textContent =
    "Saving...";


  topStatus.textContent =
    "Saving...";


  clearTimeout(
    autosaveTimer
  );


  autosaveTimer =
    setTimeout(

      function() {

        saveProject()
          .catch(
            showError
          );

      },

      400

    );

}


// =========================================================
// PROJECT
// =========================================================

function createBlankProject() {

  return {

    version:
      2,

    bookTitle:
      "Memory Book",

    theme:
      "classic",

    showPageNumbers:
      true,

    cover: {

      enabled:
        true,

      style:
        "classic",

      title:
        "Memory Book",

      subtitle:
        "",

      dateRange:
        "",

      photoId:
        null,

      fit:
        "cover",

      zoom:
        1,

      positionX:
        50,

      positionY:
        50,

      rotation:
        0

    },

    photos:
      [],

    createdAt:
      new Date()
        .toISOString(),

    updatedAt:
      new Date()
        .toISOString()

  };

}



function normalizeProject(
  value
) {

  const clean =
    value &&
    typeof value ===
    "object"

      ? value

      : createBlankProject();


  clean.bookTitle =
    clean.bookTitle ||
    "Memory Book";


  clean.theme =
    THEMES[
      clean.theme
    ]

      ? clean.theme

      : "classic";


  clean.showPageNumbers =
    clean.showPageNumbers !==
    false;


  clean.cover = {

    enabled:
      clean.cover?.enabled !==
      false,

    style:
      [
        "classic",
        "minimal",
        "full"
      ].includes(
        clean.cover?.style
      )

        ? clean.cover.style

        : "classic",

    title:
      clean.cover?.title ||
      clean.bookTitle ||
      "Memory Book",

    subtitle:
      clean.cover?.subtitle ||
      "",

    dateRange:
      clean.cover?.dateRange ||
      "",

    photoId:
      clean.cover?.photoId ||
      null,

    fit:
      clean.cover?.fit ===
      "contain"

        ? "contain"

        : "cover",

    zoom:
      Number(
        clean.cover?.zoom
      ) ||
      1,

    positionX:
      clean.cover?.positionX ??
      50,

    positionY:
      clean.cover?.positionY ??
      50,

    rotation:
      Number(
        clean.cover?.rotation
      ) ||
      0

  };


  clean.photos =
    Array.isArray(
      clean.photos
    )

      ? clean.photos.filter(

          function(photo) {

            return (
              photo &&
              photo.blob instanceof
              Blob
            );

          }

        )

      : [];


  clean.photos.forEach(

    function(photo) {


      photo.id =
        photo.id ||
        newId();


      photo.name =
        photo.name ||
        "Photo";


      photo.pageLayout =
        LAYOUTS[
          photo.pageLayout
        ]

          ? photo.pageLayout

          : "single";


      photo.fit =
        photo.fit ===
        "contain"

          ? "contain"

          : "cover";


      photo.zoom =
        Number(
          photo.zoom
        ) ||
        1;


      photo.positionX =
        photo.positionX ??
        50;


      photo.positionY =
        photo.positionY ??
        50;


      photo.rotation =
        Number(
          photo.rotation
        ) ||
        0;


      photo.description =
        photo.description ||
        "";


      photo.date =
        photo.date ||
        "";


      photo.location =
        photo.location ||
        "";

    }

  );


  if (
    !clean.cover.photoId &&
    clean.photos[0]
  ) {

    clean.cover.photoId =
      clean.photos[0].id;

  }


  return clean;

}


// =========================================================
// PAGE GROUPS
// =========================================================

function buildPageGroups() {

  const groups =
    [];


  let index =
    0;


  let pageNumber =
    1;


  while (
    index <
    project.photos.length
  ) {

    const leader =
      project.photos[
        index
      ];


    const layout =
      LAYOUTS[
        leader.pageLayout
      ]

        ? leader.pageLayout

        : "single";


    const requested =
      LAYOUTS[
        layout
      ].count;


    const actual =
      Math.min(
        requested,
        project.photos.length -
        index
      );


    groups.push({

      pageNumber,

      layout,

      photos:
        project.photos.slice(
          index,
          index +
          actual
        )

    });


    index +=
      actual;


    pageNumber +=
      1;

  }


  return groups;

}



function getTotalPageCount() {

  return (
    buildPageGroups()
      .length +

    (
      project.cover?.enabled
        ? 1
        : 0
    )
  );

}


// =========================================================
// NAVIGATION
// =========================================================

function showOnly(
  screen
) {

  [
    homeScreen,
    builderScreen,
    previewScreen,
    progressCard,
    printReadyCard,
    errorCard
  ].forEach(

    function(item) {

      item.classList.add(
        "hidden"
      );

    }

  );


  screen.classList.remove(
    "hidden"
  );


  homeBtn.classList.toggle(
    "hidden",
    screen ===
    homeScreen
  );

}



async function refreshHome() {

  const saved =
    await loadSavedProject();


  if (
    saved &&
    Array.isArray(
      saved.photos
    ) &&
    saved.photos.length
  ) {

    const normalized =
      normalizeProject(
        saved
      );


    continueAlbumBtn
      .classList
      .remove(
        "hidden"
      );


    printSavedAlbumBtn
      .classList
      .remove(
        "hidden"
      );


    savedAlbumInfo
      .classList
      .remove(
        "hidden"
      );


    savedAlbumInfo.textContent =
      normalized.bookTitle +
      " • " +
      normalized.photos.length +
      " photos • saved " +
      formatSavedDate(
        normalized.updatedAt
      );

  }


  else {

    continueAlbumBtn
      .classList
      .add(
        "hidden"
      );


    printSavedAlbumBtn
      .classList
      .add(
        "hidden"
      );


    savedAlbumInfo
      .classList
      .add(
        "hidden"
      );

  }

}



newAlbumBtn.addEventListener(

  "click",

  async function() {


    const saved =
      await loadSavedProject();


    if (
      saved?.photos?.length
    ) {

      const okay =
        confirm(
          "Create a new album? Your current album will remain saved until the new one is saved."
        );


      if (!okay) {

        return;

      }

    }


    releaseAllObjectUrls();


    project =
      createBlankProject();


    syncProjectToForm();


    renderBuilder();


    showOnly(
      builderScreen
    );

  }

);



continueAlbumBtn.addEventListener(

  "click",

  async function() {

    try {

      const saved =
        await loadSavedProject();


      if (!saved) {

        throw new Error(
          "No saved album was found."
        );

      }


      releaseAllObjectUrls();


      project =
        normalizeProject(
          saved
        );


      syncProjectToForm();


      renderBuilder();


      showOnly(
        builderScreen
      );

    }


    catch(error) {

      showError(
        error
      );

    }

  }

);



printSavedAlbumBtn.addEventListener(

  "click",

  async function() {

    try {

      const saved =
        await loadSavedProject();


      if (!saved) {

        throw new Error(
          "No saved album was found."
        );

      }


      project =
        normalizeProject(
          saved
        );


      await prepareFlattenedAlbum();

    }


    catch(error) {

      showError(
        error
      );

    }

  }

);



homeBtn.addEventListener(

  "click",

  async function() {


    await refreshHome();


    showOnly(
      homeScreen
    );

  }

);


// =========================================================
// MAIN SETTINGS
// =========================================================

function syncProjectToForm() {

  if (!project) {

    return;

  }


  bookTitleInput.value =
    project.bookTitle;


  themeSelect.value =
    project.theme;


  pageNumbersInput.checked =
    project.showPageNumbers !==
    false;


  coverEnabledInput.checked =
    project.cover.enabled !==
    false;


  coverStyleSelect.value =
    project.cover.style;


  coverTitleInput.value =
    project.cover.title ||
    project.bookTitle;


  coverSubtitleInput.value =
    project.cover.subtitle ||
    "";


  coverDateInput.value =
    project.cover.dateRange ||
    "";


  updateCoverPhotoOptions();

}



function pullFormIntoProject() {

  if (!project) {

    return;

  }


  project.bookTitle =
    bookTitleInput.value
      .trim() ||
    "Memory Book";


  project.theme =
    THEMES[
      themeSelect.value
    ]

      ? themeSelect.value

      : "classic";


  project.showPageNumbers =
    pageNumbersInput.checked;


  project.cover.enabled =
    coverEnabledInput.checked;


  project.cover.style =
    coverStyleSelect.value;


  project.cover.title =
    coverTitleInput.value
      .trim() ||
    project.bookTitle;


  project.cover.subtitle =
    coverSubtitleInput.value
      .trim();


  project.cover.dateRange =
    coverDateInput.value
      .trim();


  project.cover.photoId =
    coverPhotoSelect.value ||
    project.photos[0]?.id ||
    null;

}



[
  bookTitleInput,
  themeSelect,
  pageNumbersInput,
  coverEnabledInput,
  coverStyleSelect,
  coverTitleInput,
  coverSubtitleInput,
  coverDateInput,
  coverPhotoSelect
].forEach(

  function(input) {


    input.addEventListener(

      "change",

      function() {

        pullFormIntoProject();

        renderBuilderSummary();

        scheduleAutosave();

      }

    );


    input.addEventListener(

      "input",

      function() {

        pullFormIntoProject();

        renderBuilderSummary();

        scheduleAutosave();

      }

    );

  }

);



saveAlbumBtn.addEventListener(

  "click",

  async function() {


    pullFormIntoProject();


    await saveProject();

  }

);


// =========================================================
// COVER PHOTO OPTIONS
// =========================================================

function updateCoverPhotoOptions() {

  if (!project) {

    return;

  }


  const current =
    project.cover.photoId ||
    "";


  coverPhotoSelect.innerHTML =
    "";


  if (
    !project.photos.length
  ) {

    const option =
      document.createElement(
        "option"
      );


    option.value =
      "";


    option.textContent =
      "Add photos first";


    coverPhotoSelect
      .appendChild(
        option
      );


    return;

  }


  project.photos.forEach(

    function(photo, index) {


      const option =
        document.createElement(
          "option"
        );


      option.value =
        photo.id;


      option.textContent =
        (
          index +
          1
        ) +
        ". " +
        (
          photo.name ||
          "Photo"
        );


      coverPhotoSelect
        .appendChild(
          option
        );

    }

  );


  if (
    project.photos.some(

      function(photo) {

        return (
          photo.id ===
          current
        );

      }

    )
  ) {

    coverPhotoSelect.value =
      current;

  }


  else {

    coverPhotoSelect.value =
      project.photos[0].id;


    project.cover.photoId =
      project.photos[0].id;

  }

}


// =========================================================
// ADD PHOTOS
// =========================================================

photoInput.addEventListener(

  "change",

  async function(event) {


    const files =
      Array.from(
        event.target.files ||
        []
      ).filter(

        function(file) {

          return file.type
            .startsWith(
              "image/"
            );

        }

      );


    if (!files.length) {

      return;

    }


    topStatus.textContent =
      "Adding photos...";


    for (
      const file
      of files
    ) {

      project.photos.push({

        id:
          newId(),

        name:
          file.name,

        blob:
          file,

        pageLayout:
          "single",

        fit:
          "cover",

        zoom:
          1,

        positionX:
          50,

        positionY:
          50,

        rotation:
          0,

        description:
          "",

        date:
          "",

        location:
          ""

      });

    }


    if (
      !project.cover.photoId &&
      project.photos[0]
    ) {

      project.cover.photoId =
        project.photos[0].id;

    }


    photoInput.value =
      "";


    renderBuilder();


    await saveProject();

  }

);


// =========================================================
// BUILDER
// =========================================================

function renderBuilder() {

  if (!project) {

    return;

  }


  emptyPhotos.classList.toggle(
    "hidden",
    project.photos.length >
    0
  );


  photoList.innerHTML =
    "";


  project.photos.forEach(

    function(photo, index) {

      photoList.appendChild(
        createPhotoCard(
          photo,
          index
        )
      );

    }

  );


  updateCoverPhotoOptions();


  renderBuilderSummary();

}



function renderBuilderSummary() {

  const photos =
    project?.photos?.length ||
    0;


  const pages =
    project
      ? getTotalPageCount()
      : 0;


  photoCountText.textContent =
    photos +
    (
      photos ===
      1

        ? " photo"

        : " photos"
    );


  pageCountText.textContent =
    pages +
    (
      pages ===
      1

        ? " page"

        : " pages"
    );

}


// =========================================================
// PHOTO CARD
// =========================================================

function createPhotoCard(
  photo,
  index
) {

  const card =
    document.createElement(
      "article"
    );


  card.className =
    "photo-card";


  const thumb =
    document.createElement(
      "div"
    );


  thumb.className =
    "photo-thumb";


  const image =
    document.createElement(
      "img"
    );


  image.src =
    getObjectUrl(
      photo
    );


  image.alt =
    photo.name ||
    "Photo";


  thumb.appendChild(
    image
  );


  const order =
    document.createElement(
      "span"
    );


  order.className =
    "photo-order";


  order.textContent =
    "#" +
    (
      index +
      1
    );


  thumb.appendChild(
    order
  );


  const fields =
    document.createElement(
      "div"
    );


  fields.className =
    "photo-fields";


  fields.appendChild(

    makeSelectField(

      "Page layout",

      photo.pageLayout,

      Object.entries(
        LAYOUTS
      ).map(

        function(
          [
            value,
            item
          ]
        ) {

          return {

            value,

            label:
              item.label

          };

        }

      ),

      function(value) {

        photo.pageLayout =
          value;


        renderBuilderSummary();


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeSelectField(

      "Photo fit",

      photo.fit,

      [

        {

          value:
            "cover",

          label:
            "Fill frame"

        },

        {

          value:
            "contain",

          label:
            "Show whole photo"

        }

      ],

      function(value) {

        photo.fit =
          value;


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeTextField(

      "Date",

      "date",

      photo.date,

      function(value) {

        photo.date =
          value;


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeTextField(

      "Location",

      "text",

      photo.location,

      function(value) {

        photo.location =
          value.slice(
            0,
            90
          );


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeTextareaField(

      "Caption",

      photo.description,

      function(value) {

        photo.description =
          value.slice(
            0,
            300
          );


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeRangeField(

      "Zoom",

      1,

      2.4,

      .05,

      photo.zoom,

      function(value) {

        photo.zoom =
          Number(
            value
          );


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeRangeField(

      "Position X",

      0,

      100,

      1,

      photo.positionX,

      function(value) {

        photo.positionX =
          Number(
            value
          );


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeRangeField(

      "Position Y",

      0,

      100,

      1,

      photo.positionY,

      function(value) {

        photo.positionY =
          Number(
            value
          );


        scheduleAutosave();

      }

    )

  );


  fields.appendChild(

    makeRangeField(

      "Rotation",

      -15,

      15,

      1,

      photo.rotation,

      function(value) {

        photo.rotation =
          Number(
            value
          );


        scheduleAutosave();

      }

    )

  );


  const controls =
    document.createElement(
      "div"
    );


  controls.className =
    "photo-controls";


  controls.appendChild(

    makeButton(

      "↑ Move Up",

      "icon-button",

      function() {

        movePhoto(
          index,
          -1
        );

      },

      index ===
      0

    )

  );


  controls.appendChild(

    makeButton(

      "↓ Move Down",

      "icon-button",

      function() {

        movePhoto(
          index,
          1
        );

      },

      index ===
      project.photos.length -
      1

    )

  );


  controls.appendChild(

    makeButton(

      "Use as Cover",

      "icon-button",

      function() {

        project.cover.photoId =
          photo.id;


        updateCoverPhotoOptions();


        scheduleAutosave();

      }

    )

  );


  controls.appendChild(

    makeButton(

      "Remove",

      "icon-button danger",

      function() {

        removePhoto(
          index
        );

      }

    )

  );


  fields.appendChild(
    controls
  );


  card.appendChild(
    thumb
  );


  card.appendChild(
    fields
  );


  return card;

}


// =========================================================
// FORM BUILDERS
// =========================================================

function makeTextField(
  label,
  type,
  value,
  onInput
) {

  const wrapper =
    document.createElement(
      "label"
    );


  wrapper.className =
    "field";


  const title =
    document.createElement(
      "span"
    );


  title.textContent =
    label;


  const input =
    document.createElement(
      "input"
    );


  input.type =
    type;


  input.value =
    value ||
    "";


  input.addEventListener(

    "input",

    function() {

      onInput(
        input.value
      );

    }

  );


  wrapper.append(
    title,
    input
  );


  return wrapper;

}



function makeTextareaField(
  label,
  value,
  onInput
) {

  const wrapper =
    document.createElement(
      "label"
    );


  wrapper.className =
    "field wide";


  const title =
    document.createElement(
      "span"
    );


  title.textContent =
    label;


  const input =
    document.createElement(
      "textarea"
    );


  input.value =
    value ||
    "";


  input.placeholder =
    "Write a memory, caption, or little story...";


  input.addEventListener(

    "input",

    function() {

      onInput(
        input.value
      );

    }

  );


  wrapper.append(
    title,
    input
  );


  return wrapper;

}



function makeSelectField(
  label,
  value,
  options,
  onChange
) {

  const wrapper =
    document.createElement(
      "label"
    );


  wrapper.className =
    "field";


  const title =
    document.createElement(
      "span"
    );


  title.textContent =
    label;


  const select =
    document.createElement(
      "select"
    );


  options.forEach(

    function(item) {

      const option =
        document.createElement(
          "option"
        );


      option.value =
        item.value;


      option.textContent =
        item.label;


      select.appendChild(
        option
      );

    }

  );


  select.value =
    value;


  select.addEventListener(

    "change",

    function() {

      onChange(
        select.value
      );

    }

  );


  wrapper.append(
    title,
    select
  );


  return wrapper;

}



function makeRangeField(
  label,
  min,
  max,
  step,
  value,
  onInput
) {

  const wrapper =
    document.createElement(
      "label"
    );


  wrapper.className =
    "field wide";


  const title =
    document.createElement(
      "span"
    );


  title.textContent =
    label;


  const row =
    document.createElement(
      "div"
    );


  row.className =
    "range-row";


  const input =
    document.createElement(
      "input"
    );


  input.type =
    "range";


  input.min =
    min;


  input.max =
    max;


  input.step =
    step;


  input.value =
    value;


  const output =
    document.createElement(
      "output"
    );


  output.textContent =
    input.value;


  input.addEventListener(

    "input",

    function() {

      output.textContent =
        input.value;


      onInput(
        input.value
      );

    }

  );


  row.append(
    input,
    output
  );


  wrapper.append(
    title,
    row
  );


  return wrapper;

}



function makeButton(
  text,
  className,
  onClick,
  disabled = false
) {

  const button =
    document.createElement(
      "button"
    );


  button.type =
    "button";


  button.className =
    className;


  button.textContent =
    text;


  button.disabled =
    disabled;


  button.addEventListener(
    "click",
    onClick
  );


  return button;

}


// =========================================================
// MOVE / REMOVE
// =========================================================

function movePhoto(
  index,
  direction
) {

  const target =
    index +
    direction;


  if (
    target <
    0 ||
    target >=
    project.photos.length
  ) {

    return;

  }


  const photo =
    project.photos.splice(
      index,
      1
    )[0];


  project.photos.splice(
    target,
    0,
    photo
  );


  renderBuilder();


  scheduleAutosave();

}



function removePhoto(
  index
) {

  const photo =
    project.photos[
      index
    ];


  const okay =
    confirm(
      "Remove this photo from the album?"
    );


  if (!okay) {

    return;

  }


  releaseObjectUrl(
    photo.id
  );


  project.photos.splice(
    index,
    1
  );


  if (
    project.cover.photoId ===
    photo.id
  ) {

    project.cover.photoId =
      project.photos[0]?.id ||
      null;

  }


  renderBuilder();


  scheduleAutosave();

}


// =========================================================
// THUMBNAIL URLS
// =========================================================

function getObjectUrl(
  photo
) {

  if (
    objectUrls.has(
      photo.id
    )
  ) {

    return objectUrls.get(
      photo.id
    );

  }


  const url =
    URL.createObjectURL(
      photo.blob
    );


  objectUrls.set(
    photo.id,
    url
  );


  return url;

}



function releaseObjectUrl(
  id
) {

  const url =
    objectUrls.get(
      id
    );


  if (url) {

    URL.revokeObjectURL(
      url
    );


    objectUrls.delete(
      id
    );

  }

}



function releaseAllObjectUrls() {

  objectUrls.forEach(

    function(url) {

      URL.revokeObjectURL(
        url
      );

    }

  );


  objectUrls.clear();

}


// =========================================================
// PREVIEW
// =========================================================

previewAlbumBtn.addEventListener(

  "click",

  generatePreview

);



async function generatePreview() {

  if (
    !project?.photos?.length
  ) {

    alert(
      "Add at least one photo first."
    );


    return;

  }


  pullFormIntoProject();


  await saveProject();


  previewBook.innerHTML =
    "";


  previewTitle.textContent =
    project.bookTitle;


  showOnly(
    previewScreen
  );


  previewProgress.classList.remove(
    "hidden"
  );


  try {

    if (
      document.fonts?.ready
    ) {

      await document.fonts.ready;

    }


    const groups =
      buildPageGroups();


    if (
      project.cover.enabled
    ) {

      previewProgressText.textContent =
        "Rendering cover...";


      appendPreviewPage(
        await renderCoverToJPEG(),
        "Cover"
      );


      await memoryPause();

    }


    for (
      const group
      of groups
    ) {

      previewProgressText.textContent =
        "Rendering page " +
        group.pageNumber +
        " of " +
        groups.length;


      appendPreviewPage(

        await renderContentPageToJPEG(
          group
        ),

        "Page " +
        group.pageNumber

      );


      await memoryPause();

    }


    previewProgress.classList.add(
      "hidden"
    );


    topStatus.textContent =
      "Preview ready";

  }


  catch(error) {

    previewProgress.classList.add(
      "hidden"
    );


    showError(
      error
    );

  }

}



function appendPreviewPage(
  dataUrl,
  label
) {

  const wrapper =
    document.createElement(
      "article"
    );


  wrapper.className =
    "preview-page";


  const image =
    document.createElement(
      "img"
    );


  image.src =
    dataUrl;


  image.alt =
    label;


  const footer =
    document.createElement(
      "div"
    );


  footer.className =
    "preview-page-label";


  footer.textContent =
    label;


  wrapper.append(
    image,
    footer
  );


  previewBook.appendChild(
    wrapper
  );

}



backToBuilderBtn.addEventListener(

  "click",

  function() {

    showOnly(
      builderScreen
    );

  }

);



previewToPrintBtn.addEventListener(

  "click",

  prepareFlattenedAlbum

);


// =========================================================
// PRINT
// =========================================================

preparePrintFromBuilderBtn.addEventListener(

  "click",

  async function() {


    if (
      !project?.photos?.length
    ) {

      alert(
        "Add at least one photo first."
      );


      return;

    }


    pullFormIntoProject();


    await saveProject();


    await prepareFlattenedAlbum();

  }

);



async function prepareFlattenedAlbum() {

  if (
    !project?.photos?.length
  ) {

    throw new Error(
      "This album contains no photos."
    );

  }


  showOnly(
    progressCard
  );


  flatBook.innerHTML =
    "";


  try {

    if (
      document.fonts?.ready
    ) {

      await document.fonts.ready;

    }


    const groups =
      buildPageGroups();


    const total =
      getTotalPageCount();


    let finished =
      0;


    if (
      project.cover.enabled
    ) {

      updateProgress(
        finished,
        total,
        "Rendering cover"
      );


      appendFlatPage(
        await renderCoverToJPEG()
      );


      finished +=
        1;


      updateProgress(
        finished,
        total,
        "Cover finished"
      );


      await memoryPause();

    }


    for (
      const group
      of groups
    ) {

      updateProgress(

        finished,

        total,

        "Rendering page " +
        group.pageNumber +
        " of " +
        groups.length

      );


      appendFlatPage(

        await renderContentPageToJPEG(
          group
        )

      );


      finished +=
        1;


      updateProgress(

        finished,

        total,

        "Finished page " +
        group.pageNumber

      );


      await memoryPause();

    }


    printReadySummary.textContent =
      total +
      " flattened album pages are ready.";


    showOnly(
      printReadyCard
    );


    topStatus.textContent =
      "Ready to print";

  }


  catch(error) {

    showError(
      error
    );

  }

}



function updateProgress(
  finished,
  total,
  label
) {

  const percent =
    Math.round(
      total
        ? finished /
          total *
          100
        : 0
    );


  progressText.textContent =
    label;


  progressBar.style.width =
    percent +
    "%";


  progressPercent.textContent =
    percent +
    "%";

}



function appendFlatPage(
  dataUrl
) {

  const image =
    document.createElement(
      "img"
    );


  image.className =
    "flat-page";


  image.src =
    dataUrl;


  image.alt =
    "Album page";


  flatBook.appendChild(
    image
  );

}



openPrintBtn.addEventListener(

  "click",

  async function() {


    const images =
      Array.from(

        flatBook.querySelectorAll(
          ".flat-page"
        )

      );


    for (
      const image
      of images
    ) {

      try {

        if (
          image.decode
        ) {

          await image.decode();

        }

      }


      catch(error) {

        console.log(
          error
        );

      }

    }


    await wait(
      400
    );


    window.print();

  }

);



returnToBuilderBtn.addEventListener(

  "click",

  function() {

    showOnly(
      builderScreen
    );

  }

);


// =========================================================
// CANVAS
// =========================================================

function createPageCanvas(
  themeName
) {

  const canvas =
    document.createElement(
      "canvas"
    );


  canvas.width =
    PAGE_WIDTH;


  canvas.height =
    PAGE_HEIGHT;


  const context =
    canvas.getContext(

      "2d",

      {
        alpha:
          false
      }

    );


  const theme =
    THEMES[
      themeName
    ] ||
    THEMES.classic;


  context.fillStyle =
    theme.background;


  context.fillRect(
    0,
    0,
    PAGE_WIDTH,
    PAGE_HEIGHT
  );


  drawLuxuryBorder(
    context,
    theme
  );


  return {

    canvas,

    context,

    theme

  };

}



function drawLuxuryBorder(
  context,
  theme
) {

  context.strokeStyle =
    theme.gold;


  context.lineWidth =
    3;


  context.strokeRect(
    38,
    38,
    PAGE_WIDTH -
    76,
    PAGE_HEIGHT -
    76
  );


  context.strokeStyle =
    theme.lightGold;


  context.lineWidth =
    1.5;


  context.strokeRect(
    54,
    54,
    PAGE_WIDTH -
    108,
    PAGE_HEIGHT -
    108
  );

}


// =========================================================
// COVER
// =========================================================

function getCoverPhoto() {

  return (
    project.photos.find(

      function(photo) {

        return (
          photo.id ===
          project.cover.photoId
        );

      }

    ) ||

    project.photos[0]
  );

}



async function renderCoverToJPEG() {

  const setup =
    createPageCanvas(
      project.theme
    );


  const canvas =
    setup.canvas;


  const context =
    setup.context;


  const theme =
    setup.theme;


  const cover =
    project.cover;


  const photo =
    getCoverPhoto();


  const image =
    await loadBlobImage(
      photo.blob
    );


  if (
    cover.style ===
    "full"
  ) {

    context.save();


    context.beginPath();


    context.rect(
      55,
      55,
      PAGE_WIDTH -
      110,
      PAGE_HEIGHT -
      110
    );


    context.clip();


    drawTransformedImage(

      context,

      image,

      55,

      55,

      PAGE_WIDTH -
      110,

      PAGE_HEIGHT -
      110,

      cover

    );


    context.restore();


    const gradient =
      context.createLinearGradient(
        0,
        PAGE_HEIGHT *
        .48,
        0,
        PAGE_HEIGHT
      );


    gradient.addColorStop(
      0,
      "rgba(0,0,0,0)"
    );


    gradient.addColorStop(
      1,
      "rgba(0,0,0,.82)"
    );


    context.fillStyle =
      gradient;


    context.fillRect(
      55,
      PAGE_HEIGHT *
      .45,
      PAGE_WIDTH -
      110,
      PAGE_HEIGHT *
      .52
    );


    context.fillStyle =
      "#ffffff";


    context.textAlign =
      "left";


    context.font =
      '600 74px "Playfair Display", Georgia';


    drawWrappedText(

      context,

      cover.title ||
      project.bookTitle,

      105,

      PAGE_HEIGHT -
      290,

      PAGE_WIDTH -
      210,

      82,

      3

    );


    context.font =
      'italic 34px "Cormorant Garamond", Georgia';


    context.fillStyle =
      "#f2e6d1";


    context.fillText(
      cover.subtitle ||
      "",
      106,
      PAGE_HEIGHT -
      165
    );


    context.font =
      '700 20px "Montserrat", Arial';


    context.fillStyle =
      "#e5c778";


    context.fillText(
      cover.dateRange ||
      "",
      106,
      PAGE_HEIGHT -
      105
    );

  }


  else if (
    cover.style ===
    "minimal"
  ) {

    context.textAlign =
      "center";


    context.fillStyle =
      theme.text;


    context.font =
      '600 76px "Playfair Display", Georgia';


    drawWrappedTextCentered(

      context,

      cover.title ||
      project.bookTitle,

      PAGE_WIDTH /
      2,

      180,

      PAGE_WIDTH -
      180,

      84

    );


    context.fillStyle =
      theme.muted;


    context.font =
      'italic 31px "Cormorant Garamond", Georgia';


    context.fillText(
      cover.subtitle ||
      "",
      PAGE_WIDTH /
      2,
      350
    );


    drawPhotoFrame(

      context,

      image,

      115,

      430,

      PAGE_WIDTH -
      230,

      1020,

      cover,

      theme

    );


    context.fillStyle =
      theme.gold;


    context.font =
      '700 20px "Montserrat", Arial';


    context.fillText(
      cover.dateRange ||
      "",
      PAGE_WIDTH /
      2,
      1575
    );

  }


  else {

    drawPhotoFrame(

      context,

      image,

      92,

      90,

      PAGE_WIDTH -
      184,

      1150,

      cover,

      theme

    );


    context.strokeStyle =
      theme.gold;


    context.lineWidth =
      2;


    context.beginPath();


    context.moveTo(
      180,
      1320
    );


    context.lineTo(
      PAGE_WIDTH -
      180,
      1320
    );


    context.stroke();


    context.textAlign =
      "center";


    context.fillStyle =
      theme.gold;


    context.font =
      '28px Georgia';


    context.fillText(
      "✦",
      PAGE_WIDTH /
      2,
      1330
    );


    context.fillStyle =
      theme.text;


    context.font =
      '600 68px "Playfair Display", Georgia';


    drawWrappedTextCentered(

      context,

      cover.title ||
      project.bookTitle,

      PAGE_WIDTH /
      2,

      1400,

      PAGE_WIDTH -
      230,

      74

    );


    context.fillStyle =
      theme.muted;


    context.font =
      'italic 31px "Cormorant Garamond", Georgia';


    context.fillText(
      cover.subtitle ||
      "",
      PAGE_WIDTH /
      2,
      1535
    );


    context.fillStyle =
      theme.gold;


    context.font =
      '700 19px "Montserrat", Arial';


    context.fillText(
      cover.dateRange ||
      "",
      PAGE_WIDTH /
      2,
      1600
    );

  }


  return canvas.toDataURL(
    "image/jpeg",
    .88
  );

}


// =========================================================
// CONTENT PAGE
// =========================================================

async function renderContentPageToJPEG(
  group
) {

  const setup =
    createPageCanvas(
      project.theme
    );


  const canvas =
    setup.canvas;


  const context =
    setup.context;


  const theme =
    setup.theme;


  drawPageHeader(
    context,
    theme,
    group.pageNumber
  );


  const items =
    [];


  for (
    const photo
    of group.photos
  ) {

    items.push({

      photo,

      image:
        await loadBlobImage(
          photo.blob
        )

    });

  }


  switch (
    group.layout
  ) {

    case "full":

      drawFullPage(
        context,
        items[0],
        theme
      );

      break;


    case "two-horizontal":

      drawTwoHorizontal(
        context,
        items,
        theme
      );

      break;


    case "two-vertical":

      drawTwoVertical(
        context,
        items,
        theme
      );

      break;


    case "three-featured":

      drawThreeFeatured(
        context,
        items,
        theme
      );

      break;


    case "four-grid":

      drawFourGrid(
        context,
        items,
        theme
      );

      break;


    case "scrapbook":

      drawScrapbook(
        context,
        items,
        theme
      );

      break;


    default:

      drawSingle(
        context,
        items[0],
        theme
      );

  }


  return canvas.toDataURL(
    "image/jpeg",
    .88
  );

}


// =========================================================
// HEADER
// =========================================================

function drawPageHeader(
  context,
  theme,
  pageNumber
) {

  context.fillStyle =
    theme.text;


  context.textAlign =
    "left";


  context.font =
    '600 27px "Playfair Display", Georgia';


  context.fillText(
    project.bookTitle,
    80,
    105
  );


  context.strokeStyle =
    theme.lightGold;


  context.lineWidth =
    1.5;


  context.beginPath();


  context.moveTo(
    80,
    126
  );


  context.lineTo(
    PAGE_WIDTH -
    80,
    126
  );


  context.stroke();


  if (
    project.showPageNumbers !==
    false
  ) {

    context.textAlign =
      "right";


    context.fillStyle =
      theme.gold;


    context.font =
      '700 18px "Montserrat", Arial';


    context.fillText(

      String(
        pageNumber
      ).padStart(
        2,
        "0"
      ),

      PAGE_WIDTH -
      82,

      105

    );

  }

}


// =========================================================
// SINGLE
// =========================================================

function drawSingle(
  context,
  item,
  theme
) {

  drawPhotoFrame(

    context,

    item.image,

    85,

    160,

    PAGE_WIDTH -
    170,

    1260,

    item.photo,

    theme

  );


  drawCaption(

    context,

    item.photo,

    105,

    1460,

    PAGE_WIDTH -
    210,

    theme,

    true

  );

}


// =========================================================
// FULL
// =========================================================

function drawFullPage(
  context,
  item,
  theme
) {

  const x =
    65;

  const y =
    150;

  const width =
    PAGE_WIDTH -
    130;

  const height =
    PAGE_HEIGHT -
    215;


  context.save();


  context.beginPath();


  context.rect(
    x,
    y,
    width,
    height
  );


  context.clip();


  drawTransformedImage(

    context,

    item.image,

    x,

    y,

    width,

    height,

    item.photo

  );


  const gradient =
    context.createLinearGradient(
      0,
      PAGE_HEIGHT -
      450,
      0,
      PAGE_HEIGHT -
      65
    );


  gradient.addColorStop(
    0,
    "rgba(0,0,0,0)"
  );


  gradient.addColorStop(
    1,
    "rgba(0,0,0,.82)"
  );


  context.fillStyle =
    gradient;


  context.fillRect(
    x,
    PAGE_HEIGHT -
    480,
    width,
    415
  );


  context.restore();


  context.textAlign =
    "left";


  context.fillStyle =
    "#e4c675";


  context.font =
    '700 19px "Montserrat", Arial';


  context.fillText(
    buildDateLocation(
      item.photo
    ),
    105,
    PAGE_HEIGHT -
    215
  );


  context.fillStyle =
    "#ffffff";


  context.font =
    'italic 32px "Cormorant Garamond", Georgia';


  drawWrappedText(

    context,

    item.photo.description,

    105,

    PAGE_HEIGHT -
    165,

    PAGE_WIDTH -
    210,

    39,

    3

  );

}


// =========================================================
// TWO SIDE-BY-SIDE
// =========================================================

function drawTwoHorizontal(
  context,
  items,
  theme
) {

  const gap =
    26;


  const width =
    (
      PAGE_WIDTH -
      170 -
      gap
    ) /
    2;


  items.forEach(

    function(item, index) {


      const x =
        85 +
        index *
        (
          width +
          gap
        );


      drawPhotoFrame(

        context,

        item.image,

        x,

        165,

        width,

        1160,

        item.photo,

        theme

      );


      drawCaption(

        context,

        item.photo,

        x +
        8,

        1365,

        width -
        16,

        theme,

        false

      );

    }

  );

}


// =========================================================
// TWO STACKED
// =========================================================

function drawTwoVertical(
  context,
  items,
  theme
) {

  items.forEach(

    function(item, index) {


      const y =
        165 +
        index *
        735;


      drawPhotoFrame(

        context,

        item.image,

        85,

        y,

        700,

        650,

        item.photo,

        theme

      );


      drawCaption(

        context,

        item.photo,

        820,

        y +
        135,

        325,

        theme,

        false

      );

    }

  );

}


// =========================================================
// THREE FEATURED
// =========================================================

function drawThreeFeatured(
  context,
  items,
  theme
) {

  if (
    items[0]
  ) {

    drawPhotoFrame(

      context,

      items[0].image,

      85,

      165,

      690,

      1230,

      items[0].photo,

      theme

    );


    drawCaption(

      context,

      items[0].photo,

      90,

      1430,

      685,

      theme,

      false

    );

  }


  if (
    items[1]
  ) {

    drawPhotoFrame(

      context,

      items[1].image,

      810,

      165,

      345,

      565,

      items[1].photo,

      theme

    );


    drawCaption(

      context,

      items[1].photo,

      810,

      750,

      345,

      theme,

      false

    );

  }


  if (
    items[2]
  ) {

    drawPhotoFrame(

      context,

      items[2].image,

      810,

      905,

      345,

      565,

      items[2].photo,

      theme

    );


    drawCaption(

      context,

      items[2].photo,

      810,

      1490,

      345,

      theme,

      false

    );

  }

}


// =========================================================
// FOUR GRID
// =========================================================

function drawFourGrid(
  context,
  items,
  theme
) {

  const gap =
    26;


  const width =
    (
      PAGE_WIDTH -
      170 -
      gap
    ) /
    2;


  const height =
    610;


  items.forEach(

    function(item, index) {


      const column =
        index %
        2;


      const row =
        Math.floor(
          index /
          2
        );


      const x =
        85 +
        column *
        (
          width +
          gap
        );


      const y =
        165 +
        row *
        745;


      drawPhotoFrame(

        context,

        item.image,

        x,

        y,

        width,

        height,

        item.photo,

        theme

      );


      drawCaption(

        context,

        item.photo,

        x +
        5,

        y +
        height +
        22,

        width -
        10,

        theme,

        false

      );

    }

  );

}


// =========================================================
// SCRAPBOOK
// =========================================================

function drawScrapbook(
  context,
  items,
  theme
) {

  const cards = [

    {

      x:
        125,

      y:
        210,

      width:
        610,

      height:
        665,

      rotation:
        -.055

    },

    {

      x:
        575,

      y:
        620,

      width:
        555,

      height:
        640,

      rotation:
        .06

    },

    {

      x:
        210,

      y:
        990,

      width:
        600,

      height:
        630,

      rotation:
        -.035

    }

  ];


  items.forEach(

    function(item, index) {


      const card =
        cards[
          index
        ];


      if (!card) {

        return;

      }


      context.save();


      context.translate(

        card.x +
        card.width /
        2,

        card.y +
        card.height /
        2

      );


      context.rotate(
        card.rotation
      );


      context.fillStyle =
        "#fffdf8";


      context.shadowColor =
        "rgba(0,0,0,.18)";


      context.shadowBlur =
        18;


      context.fillRect(

        -card.width /
        2,

        -card.height /
        2,

        card.width,

        card.height

      );


      context.shadowColor =
        "transparent";


      context.strokeStyle =
        theme.gold;


      context.lineWidth =
        2;


      context.strokeRect(

        -card.width /
        2,

        -card.height /
        2,

        card.width,

        card.height

      );


      drawTransformedImage(

        context,

        item.image,

        -card.width /
        2 +
        22,

        -card.height /
        2 +
        22,

        card.width -
        44,

        card.height -
        170,

        item.photo

      );


      context.fillStyle =
        "#392919";


      context.textAlign =
        "left";


      context.font =
        '600 18px "Playfair Display", Georgia';


      context.fillText(

        buildDateLocation(
          item.photo
        ),

        -card.width /
        2 +
        27,

        card.height /
        2 -
        105

      );


      context.font =
        '500 22px "Cormorant Garamond", Georgia';


      drawWrappedText(

        context,

        item.photo.description,

        -card.width /
        2 +
        27,

        card.height /
        2 -
        65,

        card.width -
        54,

        26,

        2

      );


      context.restore();

    }

  );

}


// =========================================================
// PHOTO FRAME
// =========================================================

function drawPhotoFrame(
  context,
  image,
  x,
  y,
  width,
  height,
  photo,
  theme
) {

  context.fillStyle =
    theme.photoBackground;


  context.fillRect(
    x,
    y,
    width,
    height
  );


  context.strokeStyle =
    theme.gold;


  context.lineWidth =
    2.5;


  context.strokeRect(
    x,
    y,
    width,
    height
  );


  const inset =
    10;


  context.save();


  context.beginPath();


  context.rect(

    x +
    inset,

    y +
    inset,

    width -
    inset *
    2,

    height -
    inset *
    2

  );


  context.clip();


  drawTransformedImage(

    context,

    image,

    x +
    inset,

    y +
    inset,

    width -
    inset *
    2,

    height -
    inset *
    2,

    photo

  );


  context.restore();

}


// =========================================================
// IMAGE POSITION / ZOOM / ROTATION
// =========================================================

function drawTransformedImage(
  context,
  image,
  x,
  y,
  width,
  height,
  settings
) {

  const fit =
    settings.fit ===
    "contain"

      ? "contain"

      : "cover";


  const zoom =
    Number(
      settings.zoom
    ) ||
    1;


  const px =
    (
      settings.positionX ??
      50
    ) /
    100;


  const py =
    (
      settings.positionY ??
      50
    ) /
    100;


  const rotation =
    (
      Number(
        settings.rotation
      ) ||
      0
    ) *
    Math.PI /
    180;


  const imageWidth =
    image.naturalWidth;


  const imageHeight =
    image.naturalHeight;


  let scale;


  if (
    fit ===
    "contain"
  ) {

    scale =
      Math.min(
        width /
        imageWidth,
        height /
        imageHeight
      );

  }


  else {

    scale =
      Math.max(
        width /
        imageWidth,
        height /
        imageHeight
      );

  }


  scale *=
    zoom;


  const drawWidth =
    imageWidth *
    scale;


  const drawHeight =
    imageHeight *
    scale;


  const availableX =
    width -
    drawWidth;


  const availableY =
    height -
    drawHeight;


  const shiftX =
    (
      px -
      .5
    ) *
    availableX;


  const shiftY =
    (
      py -
      .5
    ) *
    availableY;


  context.save();


  context.translate(
    x +
    width /
    2,
    y +
    height /
    2
  );


  context.rotate(
    rotation
  );


  context.drawImage(

    image,

    -drawWidth /
    2 +
    shiftX,

    -drawHeight /
    2 +
    shiftY,

    drawWidth,

    drawHeight

  );


  context.restore();

}


// =========================================================
// CAPTION
// =========================================================

function drawCaption(
  context,
  photo,
  x,
  y,
  width,
  theme,
  large
) {

  const meta =
    buildDateLocation(
      photo
    );


  context.textAlign =
    "left";


  context.fillStyle =
    theme.gold;


  context.font =
    large

      ? '600 24px "Playfair Display", Georgia'

      : '600 18px "Playfair Display", Georgia';


  if (meta) {

    context.fillText(
      meta,
      x,
      y +
      28
    );

  }


  context.fillStyle =
    theme.text;


  context.font =
    large

      ? '500 31px "Cormorant Garamond", Georgia'

      : '500 22px "Cormorant Garamond", Georgia';


  drawWrappedText(

    context,

    photo.description,

    x,

    y +
    72,

    width,

    large
      ? 38
      : 28,

    3

  );

}


// =========================================================
// DATE + LOCATION
// =========================================================

function buildDateLocation(
  photo
) {

  const date =
    photo.date

      ? formatDate(
          photo.date
        )

      : "";


  const location =
    photo.location ||
    "";


  if (
    date &&
    location
  ) {

    return (
      date +
      " • " +
      location
    );

  }


  return (
    date ||
    location
  );

}


// =========================================================
// IMAGE LOADING
// =========================================================

function loadBlobImage(
  blob
) {

  return new Promise(

    function(resolve, reject) {


      if (!blob) {

        reject(

          new Error(
            "One of the album photos is missing."
          )

        );


        return;

      }


      const url =
        URL.createObjectURL(
          blob
        );


      const image =
        new Image();


      image.onload =
        function() {

          URL.revokeObjectURL(
            url
          );


          resolve(
            image
          );

        };


      image.onerror =
        function() {

          URL.revokeObjectURL(
            url
          );


          reject(

            new Error(
              "The browser could not decode one of the photos."
            )

          );

        };


      image.src =
        url;

    }

  );

}


// =========================================================
// TEXT WRAP
// =========================================================

function drawWrappedText(
  context,
  text,
  x,
  y,
  maxWidth,
  lineHeight,
  maxLines = 4
) {

  const words =
    String(
      text ||
      ""
    )
      .trim()
      .split(
        /\s+/
      );


  if (
    !words[0]
  ) {

    return;

  }


  let line =
    "";


  let lineNumber =
    0;


  for (
    const word
    of words
  ) {

    const test =
      line
        ? line +
          " " +
          word
        : word;


    if (
      context.measureText(
        test
      ).width >
      maxWidth &&
      line
    ) {

      context.fillText(

        line,

        x,

        y +
        lineNumber *
        lineHeight

      );


      line =
        word;


      lineNumber +=
        1;


      if (
        lineNumber >=
        maxLines
      ) {

        return;

      }

    }


    else {

      line =
        test;

    }

  }


  if (
    lineNumber <
    maxLines &&
    line
  ) {

    context.fillText(

      line,

      x,

      y +
      lineNumber *
      lineHeight

    );

  }

}



function drawWrappedTextCentered(
  context,
  text,
  centerX,
  y,
  maxWidth,
  lineHeight
) {

  const words =
    String(
      text ||
      ""
    )
      .trim()
      .split(
        /\s+/
      );


  context.textAlign =
    "center";


  let line =
    "";


  let row =
    0;


  for (
    const word
    of words
  ) {

    const test =
      line
        ? line +
          " " +
          word
        : word;


    if (
      context.measureText(
        test
      ).width >
      maxWidth &&
      line
    ) {

      context.fillText(

        line,

        centerX,

        y +
        row *
        lineHeight

      );


      line =
        word;


      row +=
        1;

    }


    else {

      line =
        test;

    }

  }


  if (line) {

    context.fillText(

      line,

      centerX,

      y +
      row *
      lineHeight

    );

  }

}


// =========================================================
// DATE
// =========================================================

function formatDate(
  value
) {

  const parts =
    value
      .split(
        "-"
      )
      .map(
        Number
      );


  if (
    parts.length !==
    3
  ) {

    return value;

  }


  const date =
    new Date(
      parts[0],
      parts[1] -
      1,
      parts[2]
    );


  return new Intl.DateTimeFormat(

    undefined,

    {

      year:
        "numeric",

      month:
        "long",

      day:
        "numeric"

    }

  ).format(
    date
  );

}



function formatSavedDate(
  value
) {

  if (!value) {

    return "recently";

  }


  try {

    return new Intl.DateTimeFormat(

      undefined,

      {

        month:
          "short",

        day:
          "numeric",

        year:
          "numeric"

      }

    ).format(
      new Date(
        value
      )
    );

  }


  catch(error) {

    return "recently";

  }

}


// =========================================================
// WAIT
// =========================================================

function wait(
  milliseconds
) {

  return new Promise(

    function(resolve) {

      setTimeout(
        resolve,
        milliseconds
      );

    }

  );

}



async function memoryPause() {

  await wait(
    90
  );

}


// =========================================================
// ERROR
// =========================================================

function showError(
  error
) {

  console.error(
    error
  );


  errorText.textContent =
    error?.message ||
    String(
      error
    );


  topStatus.textContent =
    "Error";


  showOnly(
    errorCard
  );

}



errorBackBtn.addEventListener(

  "click",

  function() {

    if (project) {

      showOnly(
        builderScreen
      );

    }


    else {

      showOnly(
        homeScreen
      );

    }

  }

);


// =========================================================
// CLEANUP
// =========================================================

window.addEventListener(

  "beforeunload",

  function() {

    releaseAllObjectUrls();

  }

);


// =========================================================
// START
// =========================================================

async function startApp() {

  try {

    topStatus.textContent =
      "Checking saved album...";


    await refreshHome();


    showOnly(
      homeScreen
    );


    topStatus.textContent =
      "Ready";

  }


  catch(error) {

    showError(
      error
    );

  }

}


startApp();