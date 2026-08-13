// =========================================================
// MEMORY BOOK CREATOR
// IPHONE FLATTENED PAGE PRINT RECOVERY
//
// Reads the existing album from IndexedDB.
// Does NOT erase or replace the album.
//
// Every finished page is rendered onto one canvas,
// converted to ONE JPEG, and then Safari prints those
// simple JPEG pages.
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
// CANVAS SIZE
//
// A4 ratio:
// 210 / 297
//
// 1240 × 1754 is approximately 150 DPI A4.
// This is intentionally below huge iPhone-photo resolution
// to reduce Safari memory pressure.
// =========================================================

const PAGE_WIDTH =
  1240;

const PAGE_HEIGHT =
  1754;



// =========================================================
// COLORS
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
// LAYOUT DEFINITIONS
// =========================================================

const LAYOUTS = {

  single: {
    count: 1
  },

  full: {
    count: 1
  },

  "two-horizontal": {
    count: 2
  },

  "two-vertical": {
    count: 2
  },

  "three-featured": {
    count: 3
  },

  "four-grid": {
    count: 4
  },

  scrapbook: {
    count: 3
  }

};



// =========================================================
// STATE
// =========================================================

let project =
  null;


let flatPageUrls =
  [];



// =========================================================
// ELEMENTS
// =========================================================

const topStatus =
  document.getElementById(
    "topStatus"
  );


const loadingCard =
  document.getElementById(
    "loadingCard"
  );


const readyCard =
  document.getElementById(
    "readyCard"
  );


const albumTitle =
  document.getElementById(
    "albumTitle"
  );


const albumSummary =
  document.getElementById(
    "albumSummary"
  );


const prepareBtn =
  document.getElementById(
    "prepareBtn"
  );


const progressCard =
  document.getElementById(
    "progressCard"
  );


const progressText =
  document.getElementById(
    "progressText"
  );


const progressBar =
  document.getElementById(
    "progressBar"
  );


const progressPercent =
  document.getElementById(
    "progressPercent"
  );


const printReadyCard =
  document.getElementById(
    "printReadyCard"
  );


const printReadySummary =
  document.getElementById(
    "printReadySummary"
  );


const openPrintBtn =
  document.getElementById(
    "openPrintBtn"
  );


const errorCard =
  document.getElementById(
    "errorCard"
  );


const errorText =
  document.getElementById(
    "errorText"
  );


const flatBook =
  document.getElementById(
    "flatBook"
  );



// =========================================================
// DATABASE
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



// =========================================================
// LOAD EXISTING PROJECT
// =========================================================

async function loadExistingAlbum() {

  try {


    topStatus.textContent =
      "Recovering album...";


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


    project =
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

      throw new Error(
        "No saved album was found in this Safari browser."
      );

    }



    if (
      !Array.isArray(
        project.photos
      ) ||
      project.photos.length ===
      0
    ) {

      throw new Error(
        "The saved album contains no photos."
      );

    }



    loadingCard.classList.add(
      "hidden"
    );


    readyCard.classList.remove(
      "hidden"
    );


    albumTitle.textContent =
      project.cover?.title ||
      project.bookTitle ||
      "Memory Book";


    const totalPages =
      getTotalPageCount();


    albumSummary.textContent =

      project.photos.length +

      " photos • " +

      totalPages +

      " finished A4 pages";


    topStatus.textContent =
      "Album recovered";

  }

  catch (error) {


    console.error(
      error
    );


    loadingCard.classList.add(
      "hidden"
    );


    errorCard.classList.remove(
      "hidden"
    );


    errorText.textContent =
      error.message;


    topStatus.textContent =
      "Recovery failed";

  }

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


    const requestedCount =
      LAYOUTS[
        layout
      ].count;


    const actualCount =
      Math.min(

        requestedCount,

        project.photos.length -
        index

      );


    groups.push({

      pageNumber:
        pageNumber,

      layout:
        layout,

      photos:
        project.photos.slice(

          index,

          index +
          actualCount

        )

    });


    index +=
      actualCount;


    pageNumber +=
      1;

  }


  return groups;

}



// =========================================================
// TOTAL PAGE COUNT
// =========================================================

function getTotalPageCount() {

  return (

    buildPageGroups().length +

    (
      project.cover?.enabled
        ? 1
        : 0
    )

  );

}



// =========================================================
// PREPARE
// =========================================================

prepareBtn.addEventListener(

  "click",

  prepareFlattenedAlbum

);



async function prepareFlattenedAlbum() {

  readyCard.classList.add(
    "hidden"
  );


  errorCard.classList.add(
    "hidden"
  );


  printReadyCard.classList.add(
    "hidden"
  );


  progressCard.classList.remove(
    "hidden"
  );


  flatBook.innerHTML =
    "";


  clearFlatUrls();



  try {


    topStatus.textContent =
      "Building print pages...";


    /*
      Wait for our web fonts before canvas rendering.
    */

    if (
      document.fonts &&
      document.fonts.ready
    ) {

      await document.fonts.ready;

    }



    const groups =
      buildPageGroups();


    const totalPages =
      groups.length +

      (
        project.cover?.enabled
          ? 1
          : 0
      );


    let finishedPages =
      0;



    // =====================================================
    // COVER
    // =====================================================

    if (
      project.cover?.enabled
    ) {


      updateProgress(

        finishedPages,

        totalPages,

        "Rendering cover"

      );


      const coverData =
        await renderCoverToJPEG();


      appendFlatPage(
        coverData
      );


      finishedPages +=
        1;


      await memoryPause();

    }



    // =====================================================
    // CONTENT PAGES
    // =====================================================

    for (
      let groupIndex = 0;
      groupIndex <
      groups.length;
      groupIndex += 1
    ) {


      const group =
        groups[
          groupIndex
        ];


      updateProgress(

        finishedPages,

        totalPages,

        "Rendering page " +
        group.pageNumber +
        " of " +
        groups.length

      );


      const jpeg =
        await renderContentPageToJPEG(
          group
        );


      appendFlatPage(
        jpeg
      );


      finishedPages +=
        1;


      updateProgress(

        finishedPages,

        totalPages,

        "Finished page " +
        group.pageNumber

      );


      await memoryPause();

    }



    progressCard.classList.add(
      "hidden"
    );


    printReadyCard.classList.remove(
      "hidden"
    );


    printReadySummary.textContent =

      totalPages +

      " flattened A4 pages are ready.";


    topStatus.textContent =
      "Ready to print";

  }

  catch (error) {


    console.error(
      error
    );


    progressCard.classList.add(
      "hidden"
    );


    errorCard.classList.remove(
      "hidden"
    );


    errorText.textContent =

      "Page preparation failed: " +

      error.message;


    topStatus.textContent =
      "Preparation failed";

  }

}



// =========================================================
// PROGRESS
// =========================================================

function updateProgress(
  finished,
  total,
  label
) {

  const percentage =
    Math.round(

      total === 0

        ? 0

        : (
            finished /
            total
          ) *
          100

    );


  progressText.textContent =
    label;


  progressBar.style.width =
    percentage +
    "%";


  progressPercent.textContent =
    percentage +
    "%";

}



// =========================================================
// APPEND FLAT PAGE
// =========================================================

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



// =========================================================
// PRINT
// =========================================================

openPrintBtn.addEventListener(

  "click",

  async function() {


    topStatus.textContent =
      "Opening print screen...";


    /*
      Wait for every flattened JPEG to be decoded.
    */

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

      catch (error) {

        // Continue.

      }

    }


    await wait(
      400
    );


    window.print();


    topStatus.textContent =
      "Ready to print";

  }

);



// =========================================================
// CREATE CANVAS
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
        alpha: false
      }

    );


  const theme =
    getTheme(
      themeName
    );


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



// =========================================================
// THEME
// =========================================================

function getTheme(
  name
) {

  return (

    THEMES[name] ||
    THEMES.classic

  );

}



// =========================================================
// BORDER
// =========================================================

function drawLuxuryBorder(
  context,
  theme
) {

  const outer =
    38;


  const inner =
    54;


  context.strokeStyle =
    theme.gold;


  context.lineWidth =
    3.5;


  context.strokeRect(

    outer,

    outer,

    PAGE_WIDTH -
    outer * 2,

    PAGE_HEIGHT -
    outer * 2

  );


  context.strokeStyle =
    theme.lightGold;


  context.lineWidth =
    1.5;


  context.strokeRect(

    inner,

    inner,

    PAGE_WIDTH -
    inner * 2,

    PAGE_HEIGHT -
    inner * 2

  );

}



// =========================================================
// COVER
// =========================================================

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
    project.cover ||
    {};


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

    drawTransformedImage(

      context,

      image,

      0,

      0,

      PAGE_WIDTH,

      PAGE_HEIGHT,

      cover

    );


    const gradient =
      context.createLinearGradient(

        0,

        PAGE_HEIGHT *
        .55,

        0,

        PAGE_HEIGHT

      );


    gradient.addColorStop(

      0,

      "rgba(0,0,0,0)"

    );


    gradient.addColorStop(

      1,

      "rgba(0,0,0,.78)"

    );


    context.fillStyle =
      gradient;


    context.fillRect(

      0,

      PAGE_HEIGHT *
      .5,

      PAGE_WIDTH,

      PAGE_HEIGHT *
      .5

    );


    context.fillStyle =
      "#ffffff";


    context.textAlign =
      "left";


    context.font =
      '600 72px "Playfair Display", Georgia';


    drawWrappedText(

      context,

      cover.title ||
      project.bookTitle ||
      "Memory Book",

      100,

      PAGE_HEIGHT -
      285,

      PAGE_WIDTH -
      200,

      82

    );


    context.font =
      'italic 34px "Cormorant Garamond", Georgia';


    context.fillStyle =
      "#f3e8d0";


    context.fillText(

      cover.subtitle ||
      "",

      102,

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

      102,

      PAGE_HEIGHT -
      105

    );

  }


  else if (
    cover.style ===
    "minimal"
  ) {

    context.fillStyle =
      theme.text;


    context.textAlign =
      "center";


    context.font =
      '600 77px "Playfair Display", Georgia';


    drawWrappedTextCentered(

      context,

      cover.title ||
      project.bookTitle ||
      "Memory Book",

      PAGE_WIDTH /
      2,

      185,

      PAGE_WIDTH -
      180,

      84

    );


    context.font =
      'italic 31px "Cormorant Garamond", Georgia';


    context.fillStyle =
      theme.muted;


    context.fillText(

      cover.subtitle ||
      "",

      PAGE_WIDTH /
      2,

      340

    );


    drawPhotoFrame(

      context,

      image,

      115,

      420,

      PAGE_WIDTH -
      230,

      1050,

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

      1160,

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



    context.fillStyle =
      theme.background;


    context.fillRect(

      PAGE_WIDTH /
      2 -
      32,

      1305,

      64,

      30

    );


    context.fillStyle =
      theme.gold;


    context.textAlign =
      "center";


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
      project.bookTitle ||
      "Memory Book",

      PAGE_WIDTH /
      2,

      1400,

      PAGE_WIDTH -
      230,

      74

    );


    context.font =
      'italic 31px "Cormorant Garamond", Georgia';


    context.fillStyle =
      theme.muted;


    context.fillText(

      cover.subtitle ||
      "",

      PAGE_WIDTH /
      2,

      1535

    );


    context.font =
      '700 19px "Montserrat", Arial';


    context.fillStyle =
      theme.gold;


    context.fillText(

      cover.dateRange ||
      "",

      PAGE_WIDTH /
      2,

      1600

    );

  }



  image.src =
    "";


  const result =
    canvas.toDataURL(

      "image/jpeg",

      .88

    );


  canvas.width =
    1;


  canvas.height =
    1;


  return result;

}



// =========================================================
// COVER PHOTO
// =========================================================

function getCoverPhoto() {

  const photoId =
    project.cover?.photoId;


  return (

    project.photos.find(

      function(photo) {

        return (
          photo.id ===
          photoId
        );

      }

    )

    ||

    project.photos[0]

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



  const loadedPhotos =
    [];


  for (
    const photo
    of group.photos
  ) {

    const image =
      await loadBlobImage(
        photo.blob
      );


    loadedPhotos.push({

      photo,

      image

    });

  }



  if (
    group.layout ===
    "full"
  ) {

    drawFullPage(

      context,

      loadedPhotos[0],

      theme

    );

  }


  else if (
    group.layout ===
    "two-horizontal"
  ) {

    drawTwoHorizontal(

      context,

      loadedPhotos,

      theme

    );

  }


  else if (
    group.layout ===
    "two-vertical"
  ) {

    drawTwoVertical(

      context,

      loadedPhotos,

      theme

    );

  }


  else if (
    group.layout ===
    "three-featured"
  ) {

    drawThreeFeatured(

      context,

      loadedPhotos,

      theme

    );

  }


  else if (
    group.layout ===
    "four-grid"
  ) {

    drawFourGrid(

      context,

      loadedPhotos,

      theme

    );

  }


  else if (
    group.layout ===
    "scrapbook"
  ) {

    drawScrapbook(

      context,

      loadedPhotos,

      theme

    );

  }


  else {

    drawSingle(

      context,

      loadedPhotos[0],

      theme

    );

  }



  loadedPhotos.forEach(

    function(item) {

      item.image.src =
        "";

    }

  );



  const result =
    canvas.toDataURL(

      "image/jpeg",

      .88

    );


  canvas.width =
    1;


  canvas.height =
    1;


  return result;

}



// =========================================================
// PAGE HEADER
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

    project.bookTitle ||
    "Memory Book",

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
// SINGLE PAGE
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

    190,

    theme,

    true

  );

}



// =========================================================
// FULL PAGE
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
      420,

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

    "rgba(0,0,0,.80)"

  );


  context.fillStyle =
    gradient;


  context.fillRect(

    x,

    PAGE_HEIGHT -
    470,

    width,

    405

  );


  context.restore();



  context.fillStyle =
    "#e4c675";


  context.textAlign =
    "left";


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

    item.photo.description ||
    "",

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
// TWO HORIZONTAL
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

        x + 8,

        1365,

        width - 16,

        260,

        theme,

        false

      );

    }

  );

}



// =========================================================
// TWO VERTICAL
// =========================================================

function drawTwoVertical(
  context,
  items,
  theme
) {

  const pageWidth =
    PAGE_WIDTH -
    170;


  const blockHeight =
    690;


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

        blockHeight,

        item.photo,

        theme

      );


      drawCaption(

        context,

        item.photo,

        820,

        y + 130,

        325,

        350,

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

      190,

      theme,

      false

    );

  }



  const x =
    810;


  const width =
    345;


  if (
    items[1]
  ) {

    drawPhotoFrame(

      context,

      items[1].image,

      x,

      165,

      width,

      565,

      items[1].photo,

      theme

    );


    drawCaption(

      context,

      items[1].photo,

      x,

      750,

      width,

      125,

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

      x,

      905,

      width,

      565,

      items[2].photo,

      theme

    );


    drawCaption(

      context,

      items[2].photo,

      x,

      1490,

      width,

      125,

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

        x + 5,

        y +
        height +
        22,

        width - 10,

        110,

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
      x: 125,
      y: 210,
      width: 610,
      height: 665,
      rotation: -0.055
    },

    {
      x: 575,
      y: 620,
      width: 555,
      height: 640,
      rotation: 0.06
    },

    {
      x: 210,
      y: 990,
      width: 600,
      height: 630,
      rotation: -0.035
    }

  ];


  items.forEach(

    function(item, index) {

      const card =
        cards[index];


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
        "rgba(0,0,0,.17)";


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

        item.photo.description ||
        "",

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

    x + inset,

    y + inset,

    width -
    inset * 2,

    height -
    inset * 2

  );


  context.clip();


  drawTransformedImage(

    context,

    image,

    x + inset,

    y + inset,

    width -
    inset * 2,

    height -
    inset * 2,

    photo

  );


  context.restore();



  context.strokeStyle =
    theme.lightGold;


  context.lineWidth =
    1;


  context.strokeRect(

    x + 6,

    y + 6,

    width - 12,

    height - 12

  );

}



// =========================================================
// TRANSFORMED IMAGE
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


  const positionX =
    (
      settings.positionX ??
      50
    ) /
    100;


  const positionY =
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



  /*
    Position 0 = left/top
    Position 1 = right/bottom.
  */

  const availableX =
    width -
    drawWidth;


  const availableY =
    height -
    drawHeight;


  const drawX =
    availableX *
    positionX;


  const drawY =
    availableY *
    positionY;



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

    -width /
    2 +
    drawX,

    -height /
    2 +
    drawY,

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
  height,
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


  context.fillText(

    meta,

    x,

    y +
    28

  );


  context.fillStyle =
    theme.text;


  context.font =
    large

      ? '500 31px "Cormorant Garamond", Georgia'

      : '500 22px "Cormorant Garamond", Georgia';


  drawWrappedText(

    context,

    photo.description ||
    "",

    x,

    y +
    72,

    width,

    large
      ? 38
      : 28,

    large
      ? 3
      : 3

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
    location ||
    ""
  );

}



// =========================================================
// LOAD BLOB IMAGE
// =========================================================

function loadBlobImage(
  blob
) {

  return new Promise(

    function(resolve, reject) {


      if (!blob) {

        reject(
          new Error(
            "One of the saved photos is missing."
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
              "Safari could not decode one of the album photos."
            )
          );

        };


      image.src =
        url;

    }

  );

}



// =========================================================
// TEXT WRAPPING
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
    ).split(
      /\s+/
    );


  let line =
    "";


  let lineNumber =
    0;



  for (
    let index = 0;
    index <
    words.length;
    index += 1
  ) {


    const testLine =
      line +
      words[index] +
      " ";


    const metrics =
      context.measureText(
        testLine
      );


    if (
      metrics.width >
      maxWidth &&
      line
    ) {


      context.fillText(

        line.trim(),

        x,

        y +
        lineNumber *
        lineHeight

      );


      line =
        words[index] +
        " ";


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
        testLine;

    }

  }



  if (
    lineNumber <
    maxLines &&
    line
  ) {

    context.fillText(

      line.trim(),

      x,

      y +
      lineNumber *
      lineHeight

    );

  }

}



// =========================================================
// CENTERED WRAPPED TEXT
// =========================================================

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
    ).split(
      /\s+/
    );


  let line =
    "";


  let lineNumber =
    0;


  context.textAlign =
    "center";


  for (
    const word
    of words
  ) {


    const test =
      line +
      word +
      " ";


    if (
      context.measureText(
        test
      ).width >
      maxWidth &&
      line
    ) {


      context.fillText(

        line.trim(),

        centerX,

        y +
        lineNumber *
        lineHeight

      );


      line =
        word +
        " ";


      lineNumber +=
        1;

    }

    else {

      line =
        test;

    }

  }


  if (line) {

    context.fillText(

      line.trim(),

      centerX,

      y +
      lineNumber *
      lineHeight

    );

  }

}



// =========================================================
// DATE FORMAT
// =========================================================

function formatDate(
  value
) {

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
// MEMORY PAUSE
// =========================================================

async function memoryPause() {

  /*
    Let iOS Safari finish garbage collection between pages.
  */

  await wait(
    90
  );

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



// =========================================================
// CLEANUP
// =========================================================

function clearFlatUrls() {

  flatPageUrls.forEach(

    function(url) {

      try {

        URL.revokeObjectURL(
          url
        );

      }

      catch (error) {

        // Ignore.

      }

    }

  );


  flatPageUrls =
    [];

}



// =========================================================
// START
// =========================================================

loadExistingAlbum();