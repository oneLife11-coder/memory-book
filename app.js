// =========================================================
// MEMORY BOOK CREATOR
// V6 + V7 FINAL EDITION
//
// FEATURES
// - Autosave
// - Multiple layouts
// - Luxury cover
// - Cover crop / zoom / position / rotation
// - Photo crop / zoom / position / rotation
// - Final preview
// - Preflight album checker
// - Low-resolution warnings
// - Missing metadata warnings
// - Incomplete layout warnings
// - Native binary backup
// - Restore entire album
// - Print preparation
// - Font readiness
// - Image readiness
// - A4 PDF optimization
// =========================================================



// =========================================================
// LAYOUT DEFINITIONS
// =========================================================

const LAYOUTS = {

  single: {

    count: 1,

    label:
      "1 Photo — Luxury",

    description:
      "One large photograph with date, location and description."

  },


  full: {

    count: 1,

    label:
      "1 Photo — Full Page",

    description:
      "A dramatic full-page photograph with information overlaid at the bottom."

  },


  "two-horizontal": {

    count: 2,

    label:
      "2 Photos — Side by Side",

    description:
      "This photo and the next photo share one A4 page."

  },


  "two-vertical": {

    count: 2,

    label:
      "2 Photos — Stacked",

    description:
      "Two photographs stacked vertically on one page."

  },


  "three-featured": {

    count: 3,

    label:
      "3 Photos — Featured",

    description:
      "One large featured photo with two supporting photos."

  },


  "four-grid": {

    count: 4,

    label:
      "4 Photos — Grid",

    description:
      "Four photographs arranged in a balanced luxury grid."

  },


  scrapbook: {

    count: 3,

    label:
      "3 Photos — Scrapbook",

    description:
      "Three overlapping photo-card style memories."

  }

};



// =========================================================
// DEFAULT STATE
// =========================================================

function createDefaultState() {

  return {

    photos: [],

    bookTitle:
      "Our Memory Book",

    theme:
      "classic",

    showPageNumbers:
      true,

    cover: {

      enabled:
        true,

      title:
        "Our Memory Book",

      subtitle:
        "A collection of unforgettable moments",

      dateRange:
        "",

      photoId:
        "",

      style:
        "editorial",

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

    }

  };

}



let state =
  createDefaultState();


let draggedPhotoId =
  null;


let saveTimer =
  null;


let finalPreviewPages =
  [];


let finalPreviewIndex =
  0;



// =========================================================
// DOM ELEMENTS
// =========================================================

const elements = {

  photoPicker:
    document.getElementById(
      "photoPicker"
    ),

  restorePicker:
    document.getElementById(
      "restorePicker"
    ),

  addPhotosBtn:
    document.getElementById(
      "addPhotosBtn"
    ),

  emptyAddBtn:
    document.getElementById(
      "emptyAddBtn"
    ),

  newBookBtn:
    document.getElementById(
      "newBookBtn"
    ),

  preflightBtn:
    document.getElementById(
      "preflightBtn"
    ),

  backupBtn:
    document.getElementById(
      "backupBtn"
    ),

  restoreBtn:
    document.getElementById(
      "restoreBtn"
    ),

  backupBtnSecondary:
    document.getElementById(
      "backupBtnSecondary"
    ),

  restoreBtnSecondary:
    document.getElementById(
      "restoreBtnSecondary"
    ),

  previewBookBtn:
    document.getElementById(
      "previewBookBtn"
    ),

  printBtn:
    document.getElementById(
      "printBtn"
    ),

  saveStatus:
    document.getElementById(
      "saveStatus"
    ),

  bookTitle:
    document.getElementById(
      "bookTitle"
    ),

  themeSelect:
    document.getElementById(
      "themeSelect"
    ),

  showPageNumbers:
    document.getElementById(
      "showPageNumbers"
    ),

  coverEnabled:
    document.getElementById(
      "coverEnabled"
    ),

  coverSettingsFields:
    document.getElementById(
      "coverSettingsFields"
    ),

  coverTitle:
    document.getElementById(
      "coverTitle"
    ),

  coverSubtitle:
    document.getElementById(
      "coverSubtitle"
    ),

  coverDateRange:
    document.getElementById(
      "coverDateRange"
    ),

  coverPhotoSelect:
    document.getElementById(
      "coverPhotoSelect"
    ),

  coverStyle:
    document.getElementById(
      "coverStyle"
    ),

  coverFit:
    document.getElementById(
      "coverFit"
    ),

  coverZoom:
    document.getElementById(
      "coverZoom"
    ),

  coverZoomValue:
    document.getElementById(
      "coverZoomValue"
    ),

  coverPositionX:
    document.getElementById(
      "coverPositionX"
    ),

  coverPositionXValue:
    document.getElementById(
      "coverPositionXValue"
    ),

  coverPositionY:
    document.getElementById(
      "coverPositionY"
    ),

  coverPositionYValue:
    document.getElementById(
      "coverPositionYValue"
    ),

  coverRotationValue:
    document.getElementById(
      "coverRotationValue"
    ),

  rotateCoverBtn:
    document.getElementById(
      "rotateCoverBtn"
    ),

  resetCoverFramingBtn:
    document.getElementById(
      "resetCoverFramingBtn"
    ),

  photoEditorList:
    document.getElementById(
      "photoEditorList"
    ),

  photoCount:
    document.getElementById(
      "photoCount"
    ),

  emptyEditorState:
    document.getElementById(
      "emptyEditorState"
    ),

  bookPreview:
    document.getElementById(
      "bookPreview"
    ),

  pageCountDisplay:
    document.getElementById(
      "pageCountDisplay"
    ),

  photoEditorTemplate:
    document.getElementById(
      "photoEditorTemplate"
    ),


  // PREFLIGHT

  preflightModal:
    document.getElementById(
      "preflightModal"
    ),

  closePreflightBtn:
    document.getElementById(
      "closePreflightBtn"
    ),

  runPreflightAgainBtn:
    document.getElementById(
      "runPreflightAgainBtn"
    ),

  preflightPrintBtn:
    document.getElementById(
      "preflightPrintBtn"
    ),

  preflightSummary:
    document.getElementById(
      "preflightSummary"
    ),

  preflightIssues:
    document.getElementById(
      "preflightIssues"
    ),

  preflightIssueCount:
    document.getElementById(
      "preflightIssueCount"
    ),


  // FINAL PREVIEW

  finalPreview:
    document.getElementById(
      "finalPreview"
    ),

  finalBookTitle:
    document.getElementById(
      "finalBookTitle"
    ),

  finalPhotoCount:
    document.getElementById(
      "finalPhotoCount"
    ),

  finalPageCount:
    document.getElementById(
      "finalPageCount"
    ),

  finalThumbnails:
    document.getElementById(
      "finalThumbnails"
    ),

  finalPageContainer:
    document.getElementById(
      "finalPageContainer"
    ),

  finalCurrentPageLabel:
    document.getElementById(
      "finalCurrentPageLabel"
    ),

  previousPageBtn:
    document.getElementById(
      "previousPageBtn"
    ),

  nextPageBtn:
    document.getElementById(
      "nextPageBtn"
    ),

  closePreviewBtn:
    document.getElementById(
      "closePreviewBtn"
    ),

  finalPrintBtn:
    document.getElementById(
      "finalPrintBtn"
    ),

  finalCheckBtn:
    document.getElementById(
      "finalCheckBtn"
    )

};



// =========================================================
// INDEXEDDB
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
// BACKUP FILE FORMAT
// =========================================================

const BACKUP_MAGIC =
  "MEMORYBOOK7\n";


const BACKUP_VERSION =
  7;



// =========================================================
// OPEN DATABASE
// =========================================================

function openDatabase() {

  return new Promise(

    function(resolve, reject) {


      if (
        !window.indexedDB
      ) {

        reject(
          new Error(
            "IndexedDB is not available."
          )
        );

        return;

      }


      const request =
        indexedDB.open(

          DATABASE_NAME,

          DATABASE_VERSION

        );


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

    }

  );

}



// =========================================================
// SAVE PROJECT
// =========================================================

async function saveProject() {

  try {


    setSaveStatus(
      "Saving...",
      "saving"
    );


    const database =
      await openDatabase();


    const transaction =
      database.transaction(

        STORE_NAME,

        "readwrite"

      );


    const store =
      transaction.objectStore(
        STORE_NAME
      );



    const storedPhotos =
      state.photos.map(

        function(photo) {

          return {

            id:
              photo.id,

            fileName:
              photo.fileName,

            width:
              photo.width,

            height:
              photo.height,

            date:
              photo.date,

            location:
              photo.location,

            description:
              photo.description,

            fit:
              photo.fit,

            zoom:
              photo.zoom,

            positionX:
              photo.positionX,

            positionY:
              photo.positionY,

            rotation:
              photo.rotation,

            pageLayout:
              photo.pageLayout,

            blob:
              photo.file

          };

        }

      );



    const project = {

      bookTitle:
        state.bookTitle,

      theme:
        state.theme,

      showPageNumbers:
        state.showPageNumbers,

      cover:
        {

          ...state.cover

        },

      photos:
        storedPhotos,

      savedAt:
        Date.now()

    };



    store.put(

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

      }

    );


    database.close();


    setSaveStatus(
      "Saved",
      "saved"
    );

  }

  catch (error) {


    console.error(
      "Save error:",
      error
    );


    setSaveStatus(
      "Autosave unavailable",
      "error"
    );

  }

}



// =========================================================
// SCHEDULE AUTOSAVE
// =========================================================

function scheduleSave() {

  clearTimeout(
    saveTimer
  );


  setSaveStatus(
    "Saving...",
    "saving"
  );


  saveTimer =
    setTimeout(

      saveProject,

      300

    );

}



// =========================================================
// LOAD PROJECT
// =========================================================

async function loadProject() {

  try {


    const database =
      await openDatabase();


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



    const project =
      await new Promise(

        function(resolve, reject) {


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

        }

      );


    database.close();



    if (!project) {

      setSaveStatus(
        "Ready",
        "saved"
      );

      return;

    }



    revokeAllPhotoURLs();


    state =
      createDefaultState();



    state.bookTitle =
      project.bookTitle ||
      "Our Memory Book";


    state.theme =
      project.theme ||
      "classic";


    state.showPageNumbers =
      project.showPageNumbers !== false;



    if (
      project.cover
    ) {

      state.cover = {

        ...state.cover,

        ...project.cover

      };

    }



    normalizeCover();



    state.photos =
      (project.photos || [])
        .map(

          function(savedPhoto) {


            const url =
              URL.createObjectURL(
                savedPhoto.blob
              );


            const photo = {

              id:
                savedPhoto.id,

              fileName:
                savedPhoto.fileName,

              width:
                savedPhoto.width,

              height:
                savedPhoto.height,

              date:
                savedPhoto.date || "",

              location:
                savedPhoto.location || "",

              description:
                savedPhoto.description || "",

              fit:
                savedPhoto.fit || "contain",

              zoom:
                numberOr(
                  savedPhoto.zoom,
                  1
                ),

              positionX:
                numberOr(
                  savedPhoto.positionX,
                  50
                ),

              positionY:
                numberOr(
                  savedPhoto.positionY,
                  50
                ),

              rotation:
                numberOr(
                  savedPhoto.rotation,
                  0
                ),

              pageLayout:
                LAYOUTS[
                  savedPhoto.pageLayout
                ]

                  ? savedPhoto.pageLayout

                  : "single",

              file:
                savedPhoto.blob,

              url:
                url

            };


            normalizePhoto(
              photo
            );


            return photo;

          }

        );



    ensureCoverPhoto();


    syncControls();


    renderEverything();


    setSaveStatus(
      "Restored",
      "saved"
    );


    setTimeout(

      function() {

        setSaveStatus(
          "Saved",
          "saved"
        );

      },

      1000

    );

  }

  catch (error) {


    console.error(
      "Load error:",
      error
    );


    setSaveStatus(
      "Autosave unavailable",
      "error"
    );

  }

}



// =========================================================
// BASIC HELPERS
// =========================================================

function numberOr(
  value,
  fallback
) {

  const number =
    Number(value);


  return Number.isFinite(number)

    ? number

    : fallback;

}



function clamp(
  value,
  minimum,
  maximum
) {

  return Math.min(

    maximum,

    Math.max(
      minimum,
      value
    )

  );

}



function normalizeRotation(
  rotation
) {

  let value =
    rotation % 360;


  if (
    value < 0
  ) {

    value += 360;

  }


  return value;

}



function createID() {

  if (
    window.crypto &&
    crypto.randomUUID
  ) {

    return crypto.randomUUID();

  }


  return (

    Date.now() +

    "-" +

    Math.random()
      .toString(16)
      .slice(2)

  );

}



function setSaveStatus(
  text,
  className
) {

  elements.saveStatus.textContent =
    text;


  elements.saveStatus.className =
    "save-status";


  if (
    className
  ) {

    elements.saveStatus
      .classList
      .add(
        className
      );

  }

}



// =========================================================
// NORMALIZE PHOTO
// =========================================================

function normalizePhoto(photo) {

  photo.fit =
    photo.fit === "cover"
      ? "cover"
      : "contain";


  photo.zoom =
    clamp(
      numberOr(
        photo.zoom,
        1
      ),
      1,
      2.5
    );


  photo.positionX =
    clamp(
      numberOr(
        photo.positionX,
        50
      ),
      0,
      100
    );


  photo.positionY =
    clamp(
      numberOr(
        photo.positionY,
        50
      ),
      0,
      100
    );


  photo.rotation =
    normalizeRotation(
      numberOr(
        photo.rotation,
        0
      )
    );


  if (
    !LAYOUTS[
      photo.pageLayout
    ]
  ) {

    photo.pageLayout =
      "single";

  }

}



// =========================================================
// NORMALIZE COVER
// =========================================================

function normalizeCover() {

  state.cover.fit =
    state.cover.fit ===
    "contain"

      ? "contain"

      : "cover";


  state.cover.zoom =
    clamp(
      numberOr(
        state.cover.zoom,
        1
      ),
      1,
      2.5
    );


  state.cover.positionX =
    clamp(
      numberOr(
        state.cover.positionX,
        50
      ),
      0,
      100
    );


  state.cover.positionY =
    clamp(
      numberOr(
        state.cover.positionY,
        50
      ),
      0,
      100
    );


  state.cover.rotation =
    normalizeRotation(
      numberOr(
        state.cover.rotation,
        0
      )
    );

}



// =========================================================
// PHOTO UPLOAD
// =========================================================

function openPhotoPicker() {

  elements.photoPicker.click();

}



elements.addPhotosBtn
  .addEventListener(

    "click",

    openPhotoPicker

  );



elements.emptyAddBtn
  .addEventListener(

    "click",

    openPhotoPicker

  );



elements.photoPicker
  .addEventListener(

    "change",

    async function(event) {


      const files =
        Array.from(
          event.target.files
        ).filter(

          function(file) {

            return file.type
              .startsWith(
                "image/"
              );

          }

        );


      if (
        files.length === 0
      ) {

        return;

      }


      setSaveStatus(
        "Adding photos...",
        "saving"
      );


      for (
        const file
        of files
      ) {

        await addPhoto(
          file
        );

      }


      event.target.value =
        "";


      ensureCoverPhoto();


      renderEverything();


      await saveProject();

    }

  );



// =========================================================
// ADD PHOTO
// =========================================================

async function addPhoto(file) {

  const url =
    URL.createObjectURL(
      file
    );


  const dimensions =
    await getImageDimensions(
      url
    );


  const photo = {

    id:
      createID(),

    file:
      file,

    fileName:
      file.name,

    url:
      url,

    width:
      dimensions.width,

    height:
      dimensions.height,

    date:
      "",

    location:
      "",

    description:
      "",

    fit:
      "contain",

    zoom:
      1,

    positionX:
      50,

    positionY:
      50,

    rotation:
      0,

    pageLayout:
      "single"

  };


  state.photos.push(
    photo
  );

}



// =========================================================
// IMAGE DIMENSIONS
// =========================================================

function getImageDimensions(url) {

  return new Promise(

    function(resolve) {


      const image =
        new Image();


      image.onload =
        function() {

          resolve({

            width:
              image.naturalWidth,

            height:
              image.naturalHeight

          });

        };


      image.onerror =
        function() {

          resolve({

            width:
              0,

            height:
              0

          });

        };


      image.src =
        url;

    }

  );

}



// =========================================================
// BOOK SETTINGS
// =========================================================

elements.bookTitle
  .addEventListener(

    "input",

    function(event) {


      state.bookTitle =
        event.target.value.trim() ||
        "Memory Book";


      renderPreview();


      scheduleSave();

    }

  );



elements.themeSelect
  .addEventListener(

    "change",

    function(event) {


      state.theme =
        event.target.value;


      renderPreview();


      scheduleSave();

    }

  );



elements.showPageNumbers
  .addEventListener(

    "change",

    function(event) {


      state.showPageNumbers =
        event.target.value ===
        "yes";


      renderPreview();


      scheduleSave();

    }

  );



// =========================================================
// COVER SETTINGS
// =========================================================

elements.coverEnabled
  .addEventListener(

    "change",

    function(event) {


      state.cover.enabled =
        event.target.checked;


      updateCoverVisibility();


      renderPreview();


      scheduleSave();

    }

  );



elements.coverTitle
  .addEventListener(

    "input",

    function(event) {


      state.cover.title =
        event.target.value;


      renderPreview();


      scheduleSave();

    }

  );



elements.coverSubtitle
  .addEventListener(

    "input",

    function(event) {


      state.cover.subtitle =
        event.target.value;


      renderPreview();


      scheduleSave();

    }

  );



elements.coverDateRange
  .addEventListener(

    "input",

    function(event) {


      state.cover.dateRange =
        event.target.value;


      renderPreview();


      scheduleSave();

    }

  );



elements.coverPhotoSelect
  .addEventListener(

    "change",

    function(event) {


      state.cover.photoId =
        event.target.value;


      renderPreview();


      scheduleSave();

    }

  );



elements.coverStyle
  .addEventListener(

    "change",

    function(event) {


      state.cover.style =
        event.target.value;


      renderPreview();


      scheduleSave();

    }

  );



// =========================================================
// COVER FRAMING
// =========================================================

elements.coverFit
  .addEventListener(

    "change",

    function(event) {


      state.cover.fit =
        event.target.value;


      renderPreview();


      scheduleSave();

    }

  );



elements.coverZoom
  .addEventListener(

    "input",

    function(event) {


      state.cover.zoom =
        Number(
          event.target.value
        ) / 100;


      refreshCoverControls();


      renderPreview();


      scheduleSave();

    }

  );



elements.coverPositionX
  .addEventListener(

    "input",

    function(event) {


      state.cover.positionX =
        Number(
          event.target.value
        );


      refreshCoverControls();


      renderPreview();


      scheduleSave();

    }

  );



elements.coverPositionY
  .addEventListener(

    "input",

    function(event) {


      state.cover.positionY =
        Number(
          event.target.value
        );


      refreshCoverControls();


      renderPreview();


      scheduleSave();

    }

  );



elements.rotateCoverBtn
  .addEventListener(

    "click",

    function() {


      state.cover.rotation =
        normalizeRotation(
          state.cover.rotation +
          90
        );


      refreshCoverControls();


      renderPreview();


      scheduleSave();

    }

  );



elements.resetCoverFramingBtn
  .addEventListener(

    "click",

    function() {


      state.cover.fit =
        "cover";


      state.cover.zoom =
        1;


      state.cover.positionX =
        50;


      state.cover.positionY =
        50;


      state.cover.rotation =
        0;


      refreshCoverControls();


      renderPreview();


      scheduleSave();

    }

  );



// =========================================================
// REFRESH COVER CONTROLS
// =========================================================

function refreshCoverControls() {

  normalizeCover();


  elements.coverFit.value =
    state.cover.fit;


  elements.coverZoom.value =
    Math.round(
      state.cover.zoom *
      100
    );


  elements.coverZoomValue.textContent =
    Math.round(
      state.cover.zoom *
      100
    ) +
    "%";


  elements.coverPositionX.value =
    state.cover.positionX;


  elements.coverPositionXValue.textContent =
    Math.round(
      state.cover.positionX
    ) +
    "%";


  elements.coverPositionY.value =
    state.cover.positionY;


  elements.coverPositionYValue.textContent =
    Math.round(
      state.cover.positionY
    ) +
    "%";


  elements.coverRotationValue.textContent =
    normalizeRotation(
      state.cover.rotation
    ) +
    "°";

}



// =========================================================
// COVER PHOTO
// =========================================================

function ensureCoverPhoto() {

  if (
    state.photos.length ===
    0
  ) {

    state.cover.photoId =
      "";

    return;

  }


  const exists =
    state.photos.some(

      function(photo) {

        return (
          photo.id ===
          state.cover.photoId
        );

      }

    );


  if (!exists) {

    state.cover.photoId =
      state.photos[0].id;

  }

}



// =========================================================
// COVER SELECT OPTIONS
// =========================================================

function renderCoverOptions() {

  const current =
    state.cover.photoId;


  elements.coverPhotoSelect.innerHTML =
    "";


  state.photos.forEach(

    function(photo, index) {


      const option =
        document.createElement(
          "option"
        );


      option.value =
        photo.id;


      option.textContent =
        "Photo " +
        (index + 1) +
        " — " +
        photo.fileName;


      elements.coverPhotoSelect
        .appendChild(
          option
        );

    }

  );


  elements.coverPhotoSelect.value =
    current;

}



// =========================================================
// COVER VISIBILITY
// =========================================================

function updateCoverVisibility() {

  elements
    .coverSettingsFields
    .classList
    .toggle(

      "cover-settings-disabled",

      !state.cover.enabled

    );

}



// =========================================================
// SYNC CONTROLS
// =========================================================

function syncControls() {

  normalizeCover();


  elements.bookTitle.value =
    state.bookTitle;


  elements.themeSelect.value =
    state.theme;


  elements.showPageNumbers.value =
    state.showPageNumbers
      ? "yes"
      : "no";


  elements.coverEnabled.checked =
    state.cover.enabled;


  elements.coverTitle.value =
    state.cover.title;


  elements.coverSubtitle.value =
    state.cover.subtitle;


  elements.coverDateRange.value =
    state.cover.dateRange;


  elements.coverStyle.value =
    state.cover.style;


  refreshCoverControls();


  renderCoverOptions();


  updateCoverVisibility();

}



// =========================================================
// BUILD PAGE GROUPS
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
    state.photos.length
  ) {


    const leader =
      state.photos[index];


    normalizePhoto(
      leader
    );


    const layout =
      LAYOUTS[
        leader.pageLayout
      ]

        ? leader.pageLayout

        : "single";


    const requestedCount =
      LAYOUTS[
        layout
      ].count;


    const availableCount =
      Math.min(

        requestedCount,

        state.photos.length -
        index

      );


    const photos =
      state.photos.slice(

        index,

        index +
        availableCount

      );


    groups.push({

      pageNumber:
        pageNumber,

      leaderId:
        leader.id,

      layout:
        layout,

      photos:
        photos,

      requestedCount:
        requestedCount,

      incomplete:
        availableCount <
        requestedCount

    });


    index +=
      availableCount;


    pageNumber +=
      1;

  }


  return groups;

}



// =========================================================
// PAGE ASSIGNMENT MAP
// =========================================================

function getPageAssignmentMap() {

  const map =
    new Map();


  const groups =
    buildPageGroups();


  groups.forEach(

    function(group) {


      group.photos.forEach(

        function(photo, slotIndex) {


          map.set(

            photo.id,

            {

              page:
                group.pageNumber,

              leaderId:
                group.leaderId,

              leader:
                slotIndex === 0,

              slot:
                slotIndex + 1,

              layout:
                group.layout

            }

          );

        }

      );

    }

  );


  return map;

}



// =========================================================
// RENDER EVERYTHING
// =========================================================

function renderEverything() {

  ensureCoverPhoto();


  renderCoverOptions();


  renderPhotoEditor();


  renderPreview();


  elements.photoCount.textContent =
    state.photos.length;


  elements.emptyEditorState.hidden =
    state.photos.length >
    0;


  updateCoverVisibility();


  refreshCoverControls();

}



// =========================================================
// RENDER PHOTO EDITOR
// =========================================================

function renderPhotoEditor() {

  elements.photoEditorList.innerHTML =
    "";


  const assignmentMap =
    getPageAssignmentMap();



  state.photos.forEach(

    function(photo, index) {


      normalizePhoto(
        photo
      );


      const assignment =
        assignmentMap.get(
          photo.id
        );


      const fragment =
        elements
          .photoEditorTemplate
          .content
          .cloneNode(true);



      const card =
        fragment.querySelector(
          ".photo-editor-card"
        );


      const thumbnail =
        fragment.querySelector(
          ".editor-thumb"
        );


      const name =
        fragment.querySelector(
          ".photo-name"
        );


      const dimensions =
        fragment.querySelector(
          ".photo-dimensions"
        );


      const assignmentLabel =
        fragment.querySelector(
          ".page-assignment"
        );


      const layoutControl =
        fragment.querySelector(
          ".layout-control"
        );


      const layoutSelect =
        fragment.querySelector(
          ".photo-page-layout"
        );


      const layoutCount =
        fragment.querySelector(
          ".layout-photo-count"
        );


      const layoutDescription =
        fragment.querySelector(
          ".layout-description"
        );


      const dateInput =
        fragment.querySelector(
          ".photo-date"
        );


      const locationInput =
        fragment.querySelector(
          ".photo-location"
        );


      const descriptionInput =
        fragment.querySelector(
          ".photo-description"
        );


      const fitSelect =
        fragment.querySelector(
          ".photo-fit"
        );


      const zoomInput =
        fragment.querySelector(
          ".photo-zoom"
        );


      const zoomValue =
        fragment.querySelector(
          ".zoom-value"
        );


      const xInput =
        fragment.querySelector(
          ".photo-position-x"
        );


      const yInput =
        fragment.querySelector(
          ".photo-position-y"
        );


      const xValue =
        fragment.querySelector(
          ".position-x-value"
        );


      const yValue =
        fragment.querySelector(
          ".position-y-value"
        );


      const left =
        fragment.querySelector(
          ".position-left"
        );


      const right =
        fragment.querySelector(
          ".position-right"
        );


      const up =
        fragment.querySelector(
          ".position-up"
        );


      const down =
        fragment.querySelector(
          ".position-down"
        );


      const rotate =
        fragment.querySelector(
          ".rotate-photo"
        );


      const rotationValue =
        fragment.querySelector(
          ".rotation-value"
        );


      const reset =
        fragment.querySelector(
          ".reset-framing"
        );


      const moveUp =
        fragment.querySelector(
          ".move-up"
        );


      const moveDown =
        fragment.querySelector(
          ".move-down"
        );


      const remove =
        fragment.querySelector(
          ".remove-photo"
        );



      card.dataset.id =
        photo.id;


      thumbnail.src =
        photo.url;


      name.textContent =
        photo.fileName;


      dimensions.textContent =

        photo.width &&
        photo.height

          ? photo.width +
            " × " +
            photo.height +
            " px"

          : "Image dimensions unavailable";



      if (
        assignment &&
        assignment.leader
      ) {


        assignmentLabel.textContent =
          "Starts page " +
          assignment.page;


        layoutSelect.disabled =
          false;


        layoutControl
          .classList
          .remove(
            "grouped-disabled"
          );

      }

      else {


        assignmentLabel.textContent =
          "Page " +
          assignment.page +
          " • photo " +
          assignment.slot +
          " of " +
          LAYOUTS[
            assignment.layout
          ].count;


        card.classList.add(
          "grouped-photo"
        );


        layoutSelect.disabled =
          true;


        layoutControl
          .classList
          .add(
            "grouped-disabled"
          );

      }



      layoutSelect.value =
        photo.pageLayout;


      dateInput.value =
        photo.date;


      locationInput.value =
        photo.location;


      descriptionInput.value =
        photo.description;


      fitSelect.value =
        photo.fit;



      function updateLayoutInfo() {

        const info =
          LAYOUTS[
            layoutSelect.value
          ];


        layoutCount.textContent =

          info.count +

          (
            info.count === 1

              ? " photo"

              : " photos"
          );


        layoutDescription.textContent =
          info.description;

      }



      function refreshFraming() {


        zoomInput.value =
          Math.round(
            photo.zoom *
            100
          );


        zoomValue.textContent =
          Math.round(
            photo.zoom *
            100
          ) +
          "%";


        xInput.value =
          photo.positionX;


        yInput.value =
          photo.positionY;


        xValue.textContent =
          Math.round(
            photo.positionX
          ) +
          "%";


        yValue.textContent =
          Math.round(
            photo.positionY
          ) +
          "%";


        rotationValue.textContent =
          normalizeRotation(
            photo.rotation
          ) +
          "°";


        applyPhotoStyle(
          thumbnail,
          photo
        );

      }



      updateLayoutInfo();


      refreshFraming();



      // ===================================================
      // LAYOUT
      // ===================================================

      layoutSelect
        .addEventListener(

          "change",

          function(event) {


            photo.pageLayout =
              event.target.value;


            renderEverything();


            scheduleSave();

          }

        );



      // ===================================================
      // DATE
      // ===================================================

      dateInput
        .addEventListener(

          "input",

          function(event) {


            photo.date =
              event.target.value;


            renderPreview();


            scheduleSave();

          }

        );



      // ===================================================
      // LOCATION
      // ===================================================

      locationInput
        .addEventListener(

          "input",

          function(event) {


            photo.location =
              event.target.value;


            renderPreview();


            scheduleSave();

          }

        );



      // ===================================================
      // DESCRIPTION
      // ===================================================

      descriptionInput
        .addEventListener(

          "input",

          function(event) {


            photo.description =
              event.target.value;


            renderPreview();


            scheduleSave();

          }

        );



      // ===================================================
      // FIT
      // ===================================================

      fitSelect
        .addEventListener(

          "change",

          function(event) {


            photo.fit =
              event.target.value;


            refreshFraming();


            renderPreview();


            scheduleSave();

          }

        );



      // ===================================================
      // ZOOM
      // ===================================================

      zoomInput
        .addEventListener(

          "input",

          function(event) {


            photo.zoom =
              Number(
                event.target.value
              ) /
              100;


            refreshFraming();


            renderPreview();


            scheduleSave();

          }

        );



      // ===================================================
      // X
      // ===================================================

      xInput
        .addEventListener(

          "input",

          function(event) {


            photo.positionX =
              Number(
                event.target.value
              );


            refreshFraming();


            renderPreview();


            scheduleSave();

          }

        );



      // ===================================================
      // Y
      // ===================================================

      yInput
        .addEventListener(

          "input",

          function(event) {


            photo.positionY =
              Number(
                event.target.value
              );


            refreshFraming();


            renderPreview();


            scheduleSave();

          }

        );



      // ===================================================
      // POSITION BUTTONS
      // ===================================================

      left.addEventListener(

        "click",

        function() {


          photo.positionX =
            clamp(
              photo.positionX -
              5,
              0,
              100
            );


          refreshFraming();


          renderPreview();


          scheduleSave();

        }

      );



      right.addEventListener(

        "click",

        function() {


          photo.positionX =
            clamp(
              photo.positionX +
              5,
              0,
              100
            );


          refreshFraming();


          renderPreview();


          scheduleSave();

        }

      );



      up.addEventListener(

        "click",

        function() {


          photo.positionY =
            clamp(
              photo.positionY -
              5,
              0,
              100
            );


          refreshFraming();


          renderPreview();


          scheduleSave();

        }

      );



      down.addEventListener(

        "click",

        function() {


          photo.positionY =
            clamp(
              photo.positionY +
              5,
              0,
              100
            );


          refreshFraming();


          renderPreview();


          scheduleSave();

        }

      );



      // ===================================================
      // ROTATE
      // ===================================================

      rotate.addEventListener(

        "click",

        function() {


          photo.rotation =
            normalizeRotation(
              photo.rotation +
              90
            );


          refreshFraming();


          renderPreview();


          scheduleSave();

        }

      );



      // ===================================================
      // RESET
      // ===================================================

      reset.addEventListener(

        "click",

        function() {


          photo.zoom =
            1;


          photo.positionX =
            50;


          photo.positionY =
            50;


          photo.rotation =
            0;


          refreshFraming();


          renderPreview();


          scheduleSave();

        }

      );



      // ===================================================
      // ORDER BUTTONS
      // ===================================================

      moveUp.disabled =
        index === 0;


      moveDown.disabled =
        index ===
        state.photos.length -
        1;



      moveUp.addEventListener(

        "click",

        function() {

          movePhoto(
            index,
            index - 1
          );

        }

      );



      moveDown.addEventListener(

        "click",

        function() {

          movePhoto(
            index,
            index + 1
          );

        }

      );



      remove.addEventListener(

        "click",

        function() {

          removePhoto(
            photo.id
          );

        }

      );



      // ===================================================
      // DRAG
      // ===================================================

      card.addEventListener(

        "dragstart",

        function(event) {


          draggedPhotoId =
            photo.id;


          card.classList.add(
            "dragging"
          );


          if (
            event.dataTransfer
          ) {

            event
              .dataTransfer
              .setData(
                "text/plain",
                photo.id
              );

          }

        }

      );



      card.addEventListener(

        "dragend",

        function() {


          draggedPhotoId =
            null;


          clearDragClasses();

        }

      );



      card.addEventListener(

        "dragover",

        function(event) {


          event.preventDefault();


          card.classList.add(
            "drag-over"
          );

        }

      );



      card.addEventListener(

        "dragleave",

        function() {


          card.classList.remove(
            "drag-over"
          );

        }

      );



      card.addEventListener(

        "drop",

        function(event) {


          event.preventDefault();


          card.classList.remove(
            "drag-over"
          );


          if (
            draggedPhotoId &&
            draggedPhotoId !==
            photo.id
          ) {

            movePhotoById(

              draggedPhotoId,

              photo.id

            );

          }

        }

      );



      elements
        .photoEditorList
        .appendChild(
          fragment
        );

    }

  );

}



// =========================================================
// CLEAR DRAG CLASSES
// =========================================================

function clearDragClasses() {

  document
    .querySelectorAll(
      ".photo-editor-card"
    )
    .forEach(

      function(card) {

        card.classList.remove(
          "dragging",
          "drag-over"
        );

      }

    );

}



// =========================================================
// IMAGE STYLE
// =========================================================

function applyPhotoStyle(
  image,
  photo
) {

  if (
    !image ||
    !photo
  ) {

    return;

  }


  image.style.objectFit =
    photo.fit;


  image.style.objectPosition =
    photo.positionX +
    "% " +
    photo.positionY +
    "%";


  image.style.transform =
    "scale(" +
    photo.zoom +
    ") rotate(" +
    photo.rotation +
    "deg)";

}



// =========================================================
// COVER IMAGE STYLE
// =========================================================

function applyCoverStyle(image) {

  if (!image) {

    return;

  }


  normalizeCover();


  image.style.objectFit =
    state.cover.fit;


  image.style.objectPosition =
    state.cover.positionX +
    "% " +
    state.cover.positionY +
    "%";


  image.style.transform =
    "scale(" +
    state.cover.zoom +
    ") rotate(" +
    state.cover.rotation +
    "deg)";

}



// =========================================================
// MOVE PHOTO
// =========================================================

function movePhoto(
  oldIndex,
  newIndex
) {

  if (
    newIndex < 0 ||
    newIndex >=
    state.photos.length ||
    oldIndex === newIndex
  ) {

    return;

  }


  const photo =
    state.photos.splice(
      oldIndex,
      1
    )[0];


  state.photos.splice(
    newIndex,
    0,
    photo
  );


  renderEverything();


  scheduleSave();

}



// =========================================================
// MOVE PHOTO BY ID
// =========================================================

function movePhotoById(
  draggedId,
  targetId
) {

  const oldIndex =
    state.photos.findIndex(

      function(photo) {

        return (
          photo.id ===
          draggedId
        );

      }

    );


  const newIndex =
    state.photos.findIndex(

      function(photo) {

        return (
          photo.id ===
          targetId
        );

      }

    );


  if (
    oldIndex === -1 ||
    newIndex === -1
  ) {

    return;

  }


  movePhoto(
    oldIndex,
    newIndex
  );

}



// =========================================================
// REMOVE PHOTO
// =========================================================

function removePhoto(id) {

  const index =
    state.photos.findIndex(

      function(photo) {

        return (
          photo.id === id
        );

      }

    );


  if (
    index === -1
  ) {

    return;

  }


  const confirmed =
    confirm(
      "Remove this photo from the album?"
    );


  if (!confirmed) {

    return;

  }


  const removed =
    state.photos.splice(
      index,
      1
    )[0];


  if (
    removed.url
  ) {

    URL.revokeObjectURL(
      removed.url
    );

  }


  ensureCoverPhoto();


  renderEverything();


  scheduleSave();

}



// =========================================================
// NORMAL PREVIEW
// =========================================================

function renderPreview() {

  elements.bookPreview.innerHTML =
    "";


  if (
    state.photos.length === 0
  ) {


    elements.bookPreview.innerHTML = `

      <div class="welcome-card no-print">

        <div>

          <div
            style="
              color:#b58a43;
              font-size:38px;
            "
          >
            ✦
          </div>

          <h2>
            Your luxury album will appear here
          </h2>

          <p>
            Upload your photographs and begin building your book.
          </p>

        </div>

      </div>

    `;


    elements.pageCountDisplay.textContent =
      "0 pages";


    return;

  }



  const pages =
    createAllBookPages();



  pages.forEach(

    function(page) {

      elements.bookPreview
        .appendChild(
          page
        );

    }

  );



  elements.pageCountDisplay.textContent =

    pages.length +

    (
      pages.length === 1

        ? " page"

        : " pages"
    );

}



// =========================================================
// CREATE ALL PAGES
// =========================================================

function createAllBookPages() {

  const pages =
    [];


  if (
    state.cover.enabled &&
    state.photos.length >
    0
  ) {

    pages.push(
      createCoverPage()
    );

  }


  const groups =
    buildPageGroups();


  groups.forEach(

    function(group) {

      pages.push(
        createContentPage(
          group
        )
      );

    }

  );


  return pages;

}



// =========================================================
// CONTENT PAGE
// =========================================================

function createContentPage(group) {

  const page =
    document.createElement(
      "article"
    );


  page.className =
    "a4-page theme-" +
    state.theme;



  if (
    group.layout ===
    "full"
  ) {

    createFullPhotoPage(

      page,

      group.photos[0],

      group.pageNumber

    );


    return page;

  }



  page.innerHTML = `

    <div class="multi-page-inner">


      <header class="page-kicker">

        <div class="book-title">

          ${escapeHTML(
            state.bookTitle
          )}

        </div>


        <div class="page-number">

          ${
            state.showPageNumbers

              ? String(
                  group.pageNumber
                ).padStart(
                  2,
                  "0"
                )

              : ""
          }

        </div>

      </header>


      <div class="page-layout-container">
      </div>


    </div>

  `;



  const container =
    page.querySelector(
      ".page-layout-container"
    );



  if (
    group.layout ===
    "single"
  ) {

    container.className =
      "page-layout-container single-layout";


    container.appendChild(
      createPhotoCell(
        group.photos[0]
      )
    );

  }



  else if (
    group.layout ===
    "two-horizontal"
  ) {

    container.className =
      "page-layout-container two-horizontal-layout";


    group.photos.forEach(

      function(photo) {

        container.appendChild(
          createPhotoCell(
            photo
          )
        );

      }

    );

  }



  else if (
    group.layout ===
    "two-vertical"
  ) {

    container.className =
      "page-layout-container two-vertical-layout";


    group.photos.forEach(

      function(photo) {

        container.appendChild(
          createPhotoCell(
            photo
          )
        );

      }

    );

  }



  else if (
    group.layout ===
    "three-featured"
  ) {

    container.className =
      "page-layout-container three-featured-layout";


    group.photos.forEach(

      function(photo) {

        container.appendChild(
          createPhotoCell(
            photo
          )
        );

      }

    );

  }



  else if (
    group.layout ===
    "four-grid"
  ) {

    container.className =
      "page-layout-container four-grid-layout";


    group.photos.forEach(

      function(photo) {

        container.appendChild(
          createPhotoCell(
            photo
          )
        );

      }

    );

  }



  else if (
    group.layout ===
    "scrapbook"
  ) {

    container.className =
      "page-layout-container scrapbook-layout";


    group.photos.forEach(

      function(photo) {


        const card =
          document.createElement(
            "div"
          );


        card.className =
          "scrapbook-card";


        const cell =
          createPhotoCell(
            photo
          );


        while (
          cell.firstChild
        ) {

          card.appendChild(
            cell.firstChild
          );

        }


        container.appendChild(
          card
        );

      }

    );

  }


  return page;

}



// =========================================================
// PHOTO CELL
// =========================================================

function createPhotoCell(photo) {

  normalizePhoto(
    photo
  );


  const cell =
    document.createElement(
      "div"
    );


  cell.className =
    "layout-cell";


  const formattedDate =
    photo.date

      ? formatDate(
          photo.date
        )

      : "";


  const location =
    photo.location ||
    "";


  cell.innerHTML = `

    <div class="layout-photo-frame">

      <div class="layout-photo-stage">

        <img
          class="layout-photo"
          src="${photo.url}"
          alt="${escapeHTML(
            photo.fileName
          )}"
        >

      </div>

    </div>


    <div class="cell-caption">


      <div class="cell-date-location">

        ${escapeHTML(
          formattedDate
        )}

        ${
          formattedDate &&
          location

            ? " • "

            : ""
        }

        ${escapeHTML(
          location
        )}

      </div>


      <div class="cell-description">

        ${escapeHTML(
          photo.description
        )}

      </div>


    </div>

  `;


  applyPhotoStyle(

    cell.querySelector(
      ".layout-photo"
    ),

    photo

  );


  return cell;

}



// =========================================================
// FULL PHOTO PAGE
// =========================================================

function createFullPhotoPage(
  page,
  photo,
  pageNumber
) {

  normalizePhoto(
    photo
  );


  const formattedDate =
    photo.date

      ? formatDate(
          photo.date
        )

      : "";


  page.innerHTML = `

    <div class="full-photo-layout">


      <div class="layout-photo-stage">

        <img
          class="layout-photo"
          src="${photo.url}"
          alt="${escapeHTML(
            photo.fileName
          )}"
        >

      </div>


      <div class="full-photo-overlay">


        <div class="full-photo-meta">

          ${escapeHTML(
            formattedDate
          )}

          ${
            formattedDate &&
            photo.location

              ? " • "

              : ""
          }

          ${escapeHTML(
            photo.location
          )}

        </div>


        <div class="full-photo-description">

          ${escapeHTML(
            photo.description
          )}

        </div>


      </div>


    </div>


    ${
      state.showPageNumbers

        ? `

          <div
            style="
              position:absolute;
              right:14mm;
              top:13mm;
              z-index:25;
              color:var(--page-border);
              font-size:2.7mm;
              font-weight:700;
              letter-spacing:.15em;
            "
          >

            ${String(
              pageNumber
            ).padStart(
              2,
              "0"
            )}

          </div>

        `

        : ""
    }

  `;


  applyPhotoStyle(

    page.querySelector(
      ".layout-photo"
    ),

    photo

  );

}



// =========================================================
// COVER PHOTO
// =========================================================

function getCoverPhoto() {

  if (
    state.photos.length ===
    0
  ) {

    return null;

  }


  return (

    state.photos.find(

      function(photo) {

        return (
          photo.id ===
          state.cover.photoId
        );

      }

    )

    ||

    state.photos[0]

  );

}



// =========================================================
// CREATE COVER PAGE
// =========================================================

function createCoverPage() {

  const page =
    document.createElement(
      "article"
    );


  page.className =
    "a4-page cover-page theme-" +
    state.theme;


  const photo =
    getCoverPhoto();


  if (!photo) {

    return page;

  }


  const title =
    escapeHTML(

      state.cover.title ||
      state.bookTitle ||
      "Memory Book"

    );


  const subtitle =
    escapeHTML(
      state.cover.subtitle
    );


  const date =
    escapeHTML(
      state.cover.dateRange
    );



  if (
    state.cover.style ===
    "editorial"
  ) {

    page.innerHTML = `

      <div class="cover-editorial-inner">


        <div class="cover-editorial-photo">

          <img
            class="cover-photo"
            src="${photo.url}"
            alt="Cover photograph"
          >

        </div>


        <div class="cover-editorial-text">

          <h1 class="cover-main-title">
            ${title}
          </h1>

          <div class="cover-subtitle">
            ${subtitle}
          </div>

          <div class="cover-date">
            ${date}
          </div>

        </div>


      </div>

    `;

  }



  else if (
    state.cover.style ===
    "minimal"
  ) {

    page.innerHTML = `

      <div class="cover-minimal-inner">


        <div class="cover-minimal-top">

          <div class="cover-minimal-title">
            ${title}
          </div>

          <div class="cover-minimal-subtitle">
            ${subtitle}
          </div>

        </div>


        <div class="cover-minimal-photo">

          <img
            class="cover-photo"
            src="${photo.url}"
            alt="Cover photograph"
          >

        </div>


        <div class="cover-minimal-date">
          ${date}
        </div>


      </div>

    `;

  }



  else {

    page.innerHTML = `

      <div class="cover-full-background">

        <img
          class="cover-photo"
          src="${photo.url}"
          alt="Cover photograph"
        >

      </div>


      <div class="cover-full-content">

        <div class="cover-full-title">
          ${title}
        </div>

        <div class="cover-full-subtitle">
          ${subtitle}
        </div>

        <div class="cover-full-date">
          ${date}
        </div>

      </div>

    `;

  }



  applyCoverStyle(

    page.querySelector(
      ".cover-photo"
    )

  );


  return page;

}



// =========================================================
// FINAL PREVIEW
// =========================================================

elements.previewBookBtn
  .addEventListener(

    "click",

    function() {


      if (
        state.photos.length ===
        0
      ) {

        alert(
          "Add at least one photo before opening Final Preview."
        );

        return;

      }


      openFinalPreview();

    }

  );



// =========================================================
// OPEN FINAL PREVIEW
// =========================================================

function openFinalPreview() {

  finalPreviewIndex =
    0;


  rebuildFinalPreview();


  elements.finalPreview
    .classList
    .add(
      "open"
    );


  elements.finalPreview
    .setAttribute(
      "aria-hidden",
      "false"
    );


  document.body
    .classList
    .add(
      "final-preview-open"
    );


  renderFinalCurrentPage();

}



// =========================================================
// CLOSE FINAL PREVIEW
// =========================================================

function closeFinalPreview() {

  elements.finalPreview
    .classList
    .remove(
      "open"
    );


  elements.finalPreview
    .setAttribute(
      "aria-hidden",
      "true"
    );


  document.body
    .classList
    .remove(
      "final-preview-open"
    );

}



// =========================================================
// FINAL PREVIEW EVENTS
// =========================================================

elements.closePreviewBtn
  .addEventListener(

    "click",

    closeFinalPreview

  );



elements.finalPrintBtn
  .addEventListener(

    "click",

    prepareAndPrint

  );



elements.finalCheckBtn
  .addEventListener(

    "click",

    function() {

      openPreflight();

    }

  );



// =========================================================
// BUILD FINAL PREVIEW DATA
// =========================================================

function rebuildFinalPreview() {

  finalPreviewPages =
    buildFinalPreviewPageData();


  elements.finalBookTitle.textContent =

    state.cover.enabled &&
    state.cover.title

      ? state.cover.title

      : state.bookTitle;


  elements.finalPhotoCount.textContent =

    state.photos.length +

    (
      state.photos.length ===
      1

        ? " photo"

        : " photos"
    );


  elements.finalPageCount.textContent =

    finalPreviewPages.length +

    (
      finalPreviewPages.length ===
      1

        ? " page"

        : " pages"
    );


  renderFinalThumbnails();

}



// =========================================================
// BUILD FINAL PAGE DATA
// =========================================================

function buildFinalPreviewPageData() {

  const result =
    [];


  if (
    state.cover.enabled
  ) {

    result.push({

      type:
        "cover",

      label:
        "Cover",

      photo:
        getCoverPhoto(),

      create:
        function() {

          return createCoverPage();

        }

    });

  }


  const groups =
    buildPageGroups();


  groups.forEach(

    function(group) {


      result.push({

        type:
          "content",

        label:
          "Page " +
          group.pageNumber,

        photo:
          group.photos[0],

        layout:
          group.layout,

        create:
          function() {

            return createContentPage(
              group
            );

          }

      });

    }

  );


  return result;

}



// =========================================================
// FINAL THUMBNAILS
// =========================================================

function renderFinalThumbnails() {

  elements.finalThumbnails.innerHTML =
    "";


  finalPreviewPages.forEach(

    function(pageData, index) {


      const button =
        document.createElement(
          "button"
        );


      button.type =
        "button";


      button.className =
        "final-thumbnail-button";


      if (
        index ===
        finalPreviewIndex
      ) {

        button.classList.add(
          "active"
        );

      }


      const preview =
        document.createElement(
          "div"
        );


      preview.className =
        "final-thumbnail-preview";


      if (
        pageData.photo &&
        pageData.photo.url
      ) {


        const image =
          document.createElement(
            "img"
          );


        image.src =
          pageData.photo.url;


        preview.appendChild(
          image
        );

      }


      const label =
        document.createElement(
          "span"
        );


      label.className =
        "final-thumbnail-label";


      label.textContent =

        pageData.type ===
        "cover"

          ? "Cover"

          : pageData.label +
            " • " +
            getShortLayoutName(
              pageData.layout
            );


      button.appendChild(
        preview
      );


      button.appendChild(
        label
      );


      button.addEventListener(

        "click",

        function() {


          finalPreviewIndex =
            index;


          renderFinalCurrentPage();


          updateFinalThumbnailSelection();

        }

      );


      elements.finalThumbnails
        .appendChild(
          button
        );

    }

  );

}



// =========================================================
// SHORT LAYOUT NAME
// =========================================================

function getShortLayoutName(
  layout
) {

  const names = {

    single:
      "Single",

    full:
      "Full",

    "two-horizontal":
      "2 Side",

    "two-vertical":
      "2 Stack",

    "three-featured":
      "3 Featured",

    "four-grid":
      "4 Grid",

    scrapbook:
      "Scrapbook"

  };


  return names[layout] ||
    "Page";

}



// =========================================================
// FINAL CURRENT PAGE
// =========================================================

function renderFinalCurrentPage() {

  elements.finalPageContainer.innerHTML =
    "";


  if (
    finalPreviewPages.length ===
    0
  ) {

    return;

  }


  finalPreviewIndex =
    clamp(

      finalPreviewIndex,

      0,

      finalPreviewPages.length -
      1

    );


  const pageData =
    finalPreviewPages[
      finalPreviewIndex
    ];


  const page =
    pageData.create();


  elements.finalPageContainer
    .appendChild(
      page
    );


  elements.finalCurrentPageLabel.textContent =

    (
      pageData.type ===
      "cover"

        ? "Cover"

        : pageData.label
    )

    +

    "  •  "

    +

    (
      finalPreviewIndex +
      1
    )

    +

    " of "

    +

    finalPreviewPages.length;


  elements.previousPageBtn.disabled =
    finalPreviewIndex ===
    0;


  elements.nextPageBtn.disabled =
    finalPreviewIndex ===
    finalPreviewPages.length -
    1;


  updateFinalThumbnailSelection();

}



// =========================================================
// THUMBNAIL SELECTION
// =========================================================

function updateFinalThumbnailSelection() {

  const buttons =
    elements.finalThumbnails
      .querySelectorAll(
        ".final-thumbnail-button"
      );


  buttons.forEach(

    function(button, index) {

      button.classList.toggle(

        "active",

        index ===
        finalPreviewIndex

      );

    }

  );


  const active =
    buttons[
      finalPreviewIndex
    ];


  if (
    active
  ) {

    active.scrollIntoView({

      block:
        "nearest",

      behavior:
        "smooth"

    });

  }

}



// =========================================================
// FINAL NAVIGATION
// =========================================================

function previousFinalPage() {

  if (
    finalPreviewIndex >
    0
  ) {

    finalPreviewIndex -=
      1;


    renderFinalCurrentPage();

  }

}



function nextFinalPage() {

  if (
    finalPreviewIndex <
    finalPreviewPages.length -
    1
  ) {

    finalPreviewIndex +=
      1;


    renderFinalCurrentPage();

  }

}



elements.previousPageBtn
  .addEventListener(

    "click",

    previousFinalPage

  );



elements.nextPageBtn
  .addEventListener(

    "click",

    nextFinalPage

  );



// =========================================================
// KEYBOARD
// =========================================================

document.addEventListener(

  "keydown",

  function(event) {


    const preflightOpen =
      elements.preflightModal
        .classList
        .contains(
          "open"
        );


    if (
      preflightOpen &&
      event.key ===
      "Escape"
    ) {

      closePreflight();

      return;

    }


    const finalOpen =
      elements.finalPreview
        .classList
        .contains(
          "open"
        );


    if (!finalOpen) {

      return;

    }


    if (
      event.key ===
      "ArrowLeft"
    ) {

      event.preventDefault();

      previousFinalPage();

    }


    else if (
      event.key ===
      "ArrowRight"
    ) {

      event.preventDefault();

      nextFinalPage();

    }


    else if (
      event.key ===
      "Escape"
    ) {

      event.preventDefault();

      closeFinalPreview();

    }

  }

);



// =========================================================
// PREFLIGHT
// =========================================================

elements.preflightBtn
  .addEventListener(

    "click",

    openPreflight

  );



elements.closePreflightBtn
  .addEventListener(

    "click",

    closePreflight

  );



elements.runPreflightAgainBtn
  .addEventListener(

    "click",

    renderPreflight

  );



elements.preflightPrintBtn
  .addEventListener(

    "click",

    prepareAndPrint

  );



elements.preflightModal
  .querySelector(
    ".modal-backdrop"
  )
  .addEventListener(

    "click",

    closePreflight

  );



// =========================================================
// OPEN PREFLIGHT
// =========================================================

function openPreflight() {

  renderPreflight();


  elements.preflightModal
    .classList
    .add(
      "open"
    );


  elements.preflightModal
    .setAttribute(
      "aria-hidden",
      "false"
    );


  document.body
    .classList
    .add(
      "modal-open"
    );

}



// =========================================================
// CLOSE PREFLIGHT
// =========================================================

function closePreflight() {

  elements.preflightModal
    .classList
    .remove(
      "open"
    );


  elements.preflightModal
    .setAttribute(
      "aria-hidden",
      "true"
    );


  document.body
    .classList
    .remove(
      "modal-open"
    );

}



// =========================================================
// RUN PREFLIGHT
// =========================================================

function runPreflightChecks() {

  const issues =
    [];


  const groups =
    buildPageGroups();


  const assignmentMap =
    getPageAssignmentMap();


  if (
    state.photos.length ===
    0
  ) {

    issues.push({

      severity:
        "error",

      title:
        "Album has no photos",

      detail:
        "Add at least one photograph before exporting."

    });

  }



  if (
    state.cover.enabled
  ) {


    const coverPhoto =
      getCoverPhoto();


    if (!coverPhoto) {

      issues.push({

        severity:
          "error",

        title:
          "Cover photo is missing",

        detail:
          "Select a photograph for the album cover."

      });

    }


    else {


      const shortEdge =
        Math.min(

          coverPhoto.width ||
          0,

          coverPhoto.height ||
          0

        );


      if (
        shortEdge <
        1500
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Cover photo may be low resolution",

          detail:
            "The cover photo is " +
            coverPhoto.width +
            " × " +
            coverPhoto.height +
            " px. A larger original may print more sharply.",

          photoId:
            coverPhoto.id

        });

      }

    }

  }



  groups.forEach(

    function(group) {


      if (
        group.incomplete
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Page " +
            group.pageNumber +
            " has an incomplete layout",

          detail:
            LAYOUTS[
              group.layout
            ].label +
            " expects " +
            group.requestedCount +
            " photos, but only " +
            group.photos.length +
            " remain in the album.",

          photoId:
            group.leaderId

        });

      }

    }

  );



  state.photos.forEach(

    function(photo, index) {


      const photoNumber =
        index + 1;


      const assignment =
        assignmentMap.get(
          photo.id
        );


      const layout =
        assignment
          ? assignment.layout
          : "single";


      if (
        !photo.width ||
        !photo.height
      ) {

        issues.push({

          severity:
            "error",

          title:
            "Photo " +
            photoNumber +
            " could not be measured",

          detail:
            photo.fileName +
            " may not have loaded correctly.",

          photoId:
            photo.id

        });

      }


      if (
        !photo.date
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            photoNumber +
            " is missing a date",

          detail:
            photo.fileName,

          photoId:
            photo.id

        });

      }


      if (
        !photo.location.trim()
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            photoNumber +
            " is missing a location",

          detail:
            photo.fileName,

          photoId:
            photo.id

        });

      }


      if (
        !photo.description.trim()
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            photoNumber +
            " has no description",

          detail:
            "Add a short memory if you want every photo to include text.",

          photoId:
            photo.id

        });

      }



      const recommendedShortEdge =
        getRecommendedShortEdge(
          layout
        );


      const actualShortEdge =
        Math.min(

          photo.width ||
          0,

          photo.height ||
          0

        );


      if (
        actualShortEdge > 0 &&
        actualShortEdge <
        recommendedShortEdge
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            photoNumber +
            " may print soft",

          detail:
            photo.width +
            " × " +
            photo.height +
            " px in the " +
            LAYOUTS[
              layout
            ].label +
            " layout. Consider using a higher-resolution original.",

          photoId:
            photo.id

        });

      }



      const descriptionLimit =
        getDescriptionRecommendation(
          layout
        );


      if (
        photo.description.length >
        descriptionLimit
      ) {

        issues.push({

          severity:
            "warning",

          title:
            "Photo " +
            photoNumber +
            " has a long description",

          detail:
            "This layout has limited caption space. Some text may be visually shortened in the page design.",

          photoId:
            photo.id

        });

      }

    }

  );



  const errors =
    issues.filter(

      function(issue) {

        return (
          issue.severity ===
          "error"
        );

      }

    );


  const warnings =
    issues.filter(

      function(issue) {

        return (
          issue.severity ===
          "warning"
        );

      }

    );


  const totalPages =
    groups.length +

    (
      state.cover.enabled
        ? 1
        : 0
    );


  return {

    issues:
      issues,

    errors:
      errors,

    warnings:
      warnings,

    photos:
      state.photos.length,

    pages:
      totalPages

  };

}



// =========================================================
// PRINT RESOLUTION RECOMMENDATION
// =========================================================

function getRecommendedShortEdge(
  layout
) {

  const values = {

    single:
      1400,

    full:
      1600,

    "two-horizontal":
      950,

    "two-vertical":
      900,

    "three-featured":
      750,

    "four-grid":
      650,

    scrapbook:
      700

  };


  return values[layout] ||
    1000;

}



// =========================================================
// DESCRIPTION LENGTH RECOMMENDATION
// =========================================================

function getDescriptionRecommendation(
  layout
) {

  const values = {

    single:
      450,

    full:
      300,

    "two-horizontal":
      180,

    "two-vertical":
      180,

    "three-featured":
      140,

    "four-grid":
      90,

    scrapbook:
      110

  };


  return values[layout] ||
    200;

}



// =========================================================
// RENDER PREFLIGHT
// =========================================================

function renderPreflight() {

  const result =
    runPreflightChecks();



  elements.preflightSummary.innerHTML = `

    <div class="preflight-stat">

      <strong>
        ${result.photos}
      </strong>

      <span>
        Photos
      </span>

    </div>


    <div class="preflight-stat">

      <strong>
        ${result.pages}
      </strong>

      <span>
        A4 Pages
      </span>

    </div>


    <div class="preflight-stat">

      <strong>
        ${result.errors.length}
      </strong>

      <span>
        Errors
      </span>

    </div>


    <div class="preflight-stat">

      <strong>
        ${result.warnings.length}
      </strong>

      <span>
        Warnings
      </span>

    </div>

  `;



  elements.preflightIssueCount.textContent =

    result.issues.length +

    (
      result.issues.length ===
      1

        ? " item"

        : " items"
    );



  elements.preflightIssues.innerHTML =
    "";



  if (
    result.issues.length ===
    0
  ) {


    elements.preflightIssues.innerHTML = `

      <div class="preflight-empty">

        <strong>
          ✓ Album looks ready
        </strong>

        <span>
          No missing information, incomplete layouts,
          or image-quality warnings were detected.
        </span>

      </div>

    `;


    return;

  }



  result.issues.forEach(

    function(issue) {


      const row =
        document.createElement(
          "div"
        );


      row.className =
        "issue-row " +
        issue.severity;



      const icon =
        document.createElement(
          "div"
        );


      icon.className =
        "issue-icon";


      icon.textContent =
        issue.severity ===
        "error"

          ? "!"

          : "⚠";



      const copy =
        document.createElement(
          "div"
        );


      copy.className =
        "issue-copy";


      const title =
        document.createElement(
          "strong"
        );


      title.textContent =
        issue.title;


      const detail =
        document.createElement(
          "span"
        );


      detail.textContent =
        issue.detail;


      copy.appendChild(
        title
      );


      copy.appendChild(
        detail
      );


      row.appendChild(
        icon
      );


      row.appendChild(
        copy
      );



      if (
        issue.photoId
      ) {


        const reviewButton =
          document.createElement(
            "button"
          );


        reviewButton.type =
          "button";


        reviewButton.className =
          "issue-review";


        reviewButton.textContent =
          "Review";


        reviewButton.addEventListener(

          "click",

          function() {


            closePreflight();


            closeFinalPreview();


            scrollToPhotoCard(
              issue.photoId
            );

          }

        );


        row.appendChild(
          reviewButton
        );

      }


      elements.preflightIssues
        .appendChild(
          row
        );

    }

  );

}



// =========================================================
// SCROLL TO PHOTO CARD
// =========================================================

function scrollToPhotoCard(
  photoId
) {

  const card =
    elements.photoEditorList
      .querySelector(
        '[data-id="' +
        photoId +
        '"]'
      );


  if (!card) {

    return;

  }


  card.scrollIntoView({

    behavior:
      "smooth",

    block:
      "center"

  });


  card.classList.add(
    "highlight-card"
  );


  setTimeout(

    function() {

      card.classList.remove(
        "highlight-card"
      );

    },

    2200

  );

}



// =========================================================
// BACKUP BUTTONS
// =========================================================

elements.backupBtn
  .addEventListener(

    "click",

    createAlbumBackup

  );



elements.backupBtnSecondary
  .addEventListener(

    "click",

    createAlbumBackup

  );



// =========================================================
// CREATE ALBUM BACKUP
// =========================================================

async function createAlbumBackup() {

  if (
    state.photos.length ===
    0
  ) {

    alert(
      "Add photos before creating an album backup."
    );

    return;

  }


  try {


    setSaveStatus(
      "Building backup...",
      "saving"
    );


    await saveProject();



    const photoMetadata =
      state.photos.map(

        function(photo) {


          return {

            id:
              photo.id,

            fileName:
              photo.fileName,

            width:
              photo.width,

            height:
              photo.height,

            date:
              photo.date,

            location:
              photo.location,

            description:
              photo.description,

            fit:
              photo.fit,

            zoom:
              photo.zoom,

            positionX:
              photo.positionX,

            positionY:
              photo.positionY,

            rotation:
              photo.rotation,

            pageLayout:
              photo.pageLayout,

            size:
              photo.file.size,

            type:
              photo.file.type ||
              "application/octet-stream"

          };

        }

      );



    const metadata = {

      format:
        "MemoryBook",

      version:
        BACKUP_VERSION,

      exportedAt:
        new Date()
          .toISOString(),

      bookTitle:
        state.bookTitle,

      theme:
        state.theme,

      showPageNumbers:
        state.showPageNumbers,

      cover:
        {

          ...state.cover

        },

      photos:
        photoMetadata

    };



    const encoder =
      new TextEncoder();


    const magicBytes =
      encoder.encode(
        BACKUP_MAGIC
      );


    const headerBytes =
      encoder.encode(
        JSON.stringify(
          metadata
        )
      );



    const lengthBuffer =
      new ArrayBuffer(
        4
      );


    new DataView(
      lengthBuffer
    ).setUint32(

      0,

      headerBytes.length,

      true

    );



    const blobParts = [

      magicBytes,

      lengthBuffer,

      headerBytes

    ];



    state.photos.forEach(

      function(photo) {

        blobParts.push(
          photo.file
        );

      }

    );



    const backupBlob =
      new Blob(

        blobParts,

        {
          type:
            "application/octet-stream"
        }

      );



    const backupURL =
      URL.createObjectURL(
        backupBlob
      );


    const anchor =
      document.createElement(
        "a"
      );


    anchor.href =
      backupURL;


    anchor.download =
      sanitizeFileName(
        state.bookTitle
      ) +
      ".memorybook";


    document.body.appendChild(
      anchor
    );


    anchor.click();


    anchor.remove();



    setTimeout(

      function() {

        URL.revokeObjectURL(
          backupURL
        );

      },

      3000

    );


    setSaveStatus(
      "Backup created",
      "saved"
    );

  }

  catch (error) {


    console.error(
      "Backup error:",
      error
    );


    setSaveStatus(
      "Backup failed",
      "error"
    );


    alert(
      "The album backup could not be created."
    );

  }

}



// =========================================================
// RESTORE BUTTONS
// =========================================================

function openRestorePicker() {

  elements.restorePicker.click();

}



elements.restoreBtn
  .addEventListener(

    "click",

    openRestorePicker

  );



elements.restoreBtnSecondary
  .addEventListener(

    "click",

    openRestorePicker

  );



// =========================================================
// RESTORE PICKER
// =========================================================

elements.restorePicker
  .addEventListener(

    "change",

    async function(event) {


      const file =
        event.target.files[
          0
        ];


      event.target.value =
        "";


      if (!file) {

        return;

      }


      const confirmed =
        confirm(

          "Restore this album backup? Your current browser album will be replaced."

        );


      if (!confirmed) {

        return;

      }


      await restoreAlbumBackup(
        file
      );

    }

  );



// =========================================================
// RESTORE ALBUM BACKUP
// =========================================================

async function restoreAlbumBackup(
  file
) {

  try {


    setSaveStatus(
      "Restoring...",
      "saving"
    );


    const encoder =
      new TextEncoder();


    const magicBytes =
      encoder.encode(
        BACKUP_MAGIC
      );


    const prefixLength =
      magicBytes.length +
      4;



    if (
      file.size <
      prefixLength
    ) {

      throw new Error(
        "File is too small."
      );

    }



    const prefixBuffer =
      await file
        .slice(
          0,
          prefixLength
        )
        .arrayBuffer();



    const prefixBytes =
      new Uint8Array(
        prefixBuffer,
        0,
        magicBytes.length
      );



    for (
      let index = 0;
      index <
      magicBytes.length;
      index += 1
    ) {

      if (
        prefixBytes[index] !==
        magicBytes[index]
      ) {

        throw new Error(
          "Not a Memory Book backup."
        );

      }

    }



    const headerLength =
      new DataView(
        prefixBuffer,
        magicBytes.length,
        4
      ).getUint32(
        0,
        true
      );



    const headerStart =
      prefixLength;


    const headerEnd =
      headerStart +
      headerLength;



    if (
      headerEnd >
      file.size
    ) {

      throw new Error(
        "Backup header is damaged."
      );

    }



    const headerText =
      await file
        .slice(
          headerStart,
          headerEnd
        )
        .text();



    const metadata =
      JSON.parse(
        headerText
      );



    if (
      metadata.format !==
      "MemoryBook"
    ) {

      throw new Error(
        "Unknown backup format."
      );

    }



    if (
      !Array.isArray(
        metadata.photos
      )
    ) {

      throw new Error(
        "Photo information is missing."
      );

    }



    let dataOffset =
      headerEnd;


    const restoredPhotos =
      [];



    metadata.photos.forEach(

      function(photoData) {


        const photoSize =
          Number(
            photoData.size
          );


        if (
          !Number.isFinite(
            photoSize
          ) ||
          photoSize <
          0
        ) {

          throw new Error(
            "Invalid photo size."
          );

        }



        const endOffset =
          dataOffset +
          photoSize;



        if (
          endOffset >
          file.size
        ) {

          throw new Error(
            "Backup photo data is incomplete."
          );

        }



        const photoBlob =
          file.slice(

            dataOffset,

            endOffset,

            photoData.type ||
            "application/octet-stream"

          );


        dataOffset =
          endOffset;



        const photoURL =
          URL.createObjectURL(
            photoBlob
          );



        const photo = {

          id:
            photoData.id ||
            createID(),

          fileName:
            photoData.fileName ||
            "Photo",

          width:
            numberOr(
              photoData.width,
              0
            ),

          height:
            numberOr(
              photoData.height,
              0
            ),

          date:
            photoData.date ||
            "",

          location:
            photoData.location ||
            "",

          description:
            photoData.description ||
            "",

          fit:
            photoData.fit ||
            "contain",

          zoom:
            numberOr(
              photoData.zoom,
              1
            ),

          positionX:
            numberOr(
              photoData.positionX,
              50
            ),

          positionY:
            numberOr(
              photoData.positionY,
              50
            ),

          rotation:
            numberOr(
              photoData.rotation,
              0
            ),

          pageLayout:
            LAYOUTS[
              photoData.pageLayout
            ]

              ? photoData.pageLayout

              : "single",

          file:
            photoBlob,

          url:
            photoURL

        };


        normalizePhoto(
          photo
        );


        restoredPhotos.push(
          photo
        );

      }

    );



    revokeAllPhotoURLs();



    state =
      createDefaultState();



    state.bookTitle =
      metadata.bookTitle ||
      "Our Memory Book";


    state.theme =
      metadata.theme ||
      "classic";


    state.showPageNumbers =
      metadata.showPageNumbers !==
      false;


    state.cover = {

      ...state.cover,

      ...(
        metadata.cover ||
        {}
      )

    };


    normalizeCover();


    state.photos =
      restoredPhotos;


    ensureCoverPhoto();


    syncControls();


    renderEverything();


    await saveProject();


    setSaveStatus(
      "Album restored",
      "saved"
    );


    alert(
      "Album restored successfully."
    );

  }

  catch (error) {


    console.error(
      "Restore error:",
      error
    );


    setSaveStatus(
      "Restore failed",
      "error"
    );


    alert(
      "This backup could not be restored. Make sure you selected a valid .memorybook file."
    );

  }

}



// =========================================================
// SANITIZE BACKUP FILE NAME
// =========================================================

function sanitizeFileName(value) {

  const clean =
    String(
      value ||
      "memory-book"
    )

      .replace(
        /[<>:"/\\|?*\x00-\x1F]/g,
        ""
      )

      .trim()

      .replace(
        /\s+/g,
        "-"
      );


  return clean ||
    "memory-book";

}



// =========================================================
// PRINT BUTTONS
// =========================================================

elements.printBtn
  .addEventListener(

    "click",

    prepareAndPrint

  );



// =========================================================
// PREPARE AND PRINT
// =========================================================

async function prepareAndPrint() {

  if (
    state.photos.length ===
    0
  ) {

    alert(
      "Add at least one photo before printing."
    );

    return;

  }


  try {


    setSaveStatus(
      "Preparing print...",
      "saving"
    );


    await saveProject();



    renderPreview();



    if (
      document.fonts &&
      document.fonts.ready
    ) {

      await document.fonts.ready;

    }



    await waitForImages(
      elements.bookPreview
    );



    setSaveStatus(
      "Print ready",
      "saved"
    );



    window.print();

  }

  catch (error) {


    console.error(
      "Print preparation error:",
      error
    );


    setSaveStatus(
      "Print preparation warning",
      "error"
    );


    window.print();

  }

}



// =========================================================
// WAIT FOR ALL IMAGES
// =========================================================

async function waitForImages(root) {

  const images =
    Array.from(
      root.querySelectorAll(
        "img"
      )
    );


  const promises =
    images.map(

      function(image) {


        if (
          image.complete &&
          image.naturalWidth >
          0
        ) {

          if (
            typeof image.decode ===
            "function"
          ) {

            return image
              .decode()
              .catch(
                function() {}
              );

          }


          return Promise.resolve();

        }



        return new Promise(

          function(resolve) {


            image.addEventListener(

              "load",

              resolve,

              {
                once:
                  true
              }

            );


            image.addEventListener(

              "error",

              resolve,

              {
                once:
                  true
              }

            );

          }

        );

      }

    );


  await Promise.all(
    promises
  );

}



// =========================================================
// NEW BOOK
// =========================================================

elements.newBookBtn
  .addEventListener(

    "click",

    async function() {


      const confirmed =
        confirm(

          "Start a new album? Your current photos and album settings will be removed from this browser. Create a Backup first if you want to keep them."

        );


      if (!confirmed) {

        return;

      }


      revokeAllPhotoURLs();


      state =
        createDefaultState();



      try {


        const database =
          await openDatabase();


        const transaction =
          database.transaction(

            STORE_NAME,

            "readwrite"

          );


        transaction
          .objectStore(
            STORE_NAME
          )
          .delete(
            PROJECT_KEY
          );


        await new Promise(

          function(resolve) {

            transaction.oncomplete =
              resolve;

          }

        );


        database.close();

      }

      catch (error) {

        console.error(
          error
        );

      }



      syncControls();


      renderEverything();


      closeFinalPreview();


      closePreflight();


      setSaveStatus(
        "New album",
        "saved"
      );

    }

  );



// =========================================================
// DATE FORMAT
// =========================================================

function formatDate(value) {

  const parts =
    value
      .split("-")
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



// =========================================================
// ESCAPE HTML
// =========================================================

function escapeHTML(value) {

  return String(
    value ||
    ""
  )

    .replaceAll(
      "&",
      "&amp;"
    )

    .replaceAll(
      "<",
      "&lt;"
    )

    .replaceAll(
      ">",
      "&gt;"
    )

    .replaceAll(
      '"',
      "&quot;"
    )

    .replaceAll(
      "'",
      "&#039;"
    );

}



// =========================================================
// REVOKE PHOTO URLs
// =========================================================

function revokeAllPhotoURLs() {

  state.photos.forEach(

    function(photo) {


      if (
        photo.url
      ) {

        URL.revokeObjectURL(
          photo.url
        );

      }

    }

  );

}



// =========================================================
// BEFORE UNLOAD
// =========================================================

window.addEventListener(

  "beforeunload",

  revokeAllPhotoURLs

);



// =========================================================
// INITIALIZE
// =========================================================

async function initializeApp() {

  normalizeCover();


  syncControls();


  renderEverything();


  await loadProject();


  syncControls();


  renderEverything();

}



initializeApp();