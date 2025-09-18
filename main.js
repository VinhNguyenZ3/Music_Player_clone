const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const PLAYER_STORAGE_KEY = "VINH_PLAYER";

const cd = $(".cd");
const playPauseBtn = $(".btn-toggle-play i");
const playlist = $(".playlist");
const heading = $("header h2");
const cdThumb = $(".cd-thumb");
const audio = $("#audio");
const player = $(".player");
const playBtn = $(".btn-toggle-play");
const progress = $(".progress-bar");
const prevBtn = $(".btn-prev");
const nextBtn = $(".btn-next");
const randomBtn = $(".btn-shuffle");
const repeatBtn = $(".btn-loop");
// const clickSong = $()

const app = {
  config: JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY)) || {},
  currentIndex: 0,
  isPlaying: false,
  isRandom: false,
  isRepeat: false,
  arrRandomSong: [],
  songs: [
    {
      name: "Attention",
      singer: "Charlie Puth",
      path: "./assets/music/song1.mp3",
      image: "./assets/img/song1.jpg",
    },
    {
      name: "Believer",
      singer: "Imagine DragonsK-391",
      path: "./assets/music/song2.mp3",
      image: "./assets/img/song2.jpg",
    },
    {
      name: "Drag Me Down",
      singer: "One Direction",
      path: "./assets/music/song3.mp3",
      image: "./assets/img/song3.jpg",
    },

    {
      name: "GIANTS",
      singer: "True Damage",
      path: "./assets/music/song4.mp3",
      image: "./assets/img/song4.jpg",
    },
    {
      name: "One Call Away",
      singer: "Charlie Puth",
      path: "./assets/music/song5.mp3",
      image: "./assets/img/song5.jpg",
    },

    {
      name: "Whatever It Takes",
      singer: "Imagine Dragons",
      path: "./assets/music/song6.mp3",
      image: "./assets/img/song6.jpg",
    },
  ],
  setConfig: function (key, value) {
    this.config[key] = value;
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(this.config));
  },

  render: function () {
    const htlms = this.songs.map((song, index) => {
      return `
      <div class="song ${
        index === this.currentIndex ? "active" : ""
      }"  data-index="${index}" >
        <div
          class="thumb"
          style="
            background-image: url('${song.image}');
          "
        ></div>
        <div class="body">
          <h3 class="title">${song.name}</h3>
          <p class="author">${song.singer}</p>
        </div>
        <div class="option">
          <i class="fas fa-ellipsis-h"></i>
        </div>
      </div>`;
    });
    playlist.innerHTML = htlms.join("");
  },

  defineProperties: function () {
    Object.defineProperty(this, "currentSong", {
      get: function () {
        return this.songs[this.currentIndex];
      },
    });
  },

  handleEvents: function () {
    const _this = this;
    const cdWidth = cd.offsetWidth;

    // Xử lý CD quay / dừng
    const cdThumbAnimate = cdThumb.animate([{ transform: "rotate(360deg)" }], {
      duration: 10000,
      iterations: Infinity,
    });
    cdThumbAnimate.pause();

    // Xử lý phóng to / thu nhỏ CD
    document.onscroll = function () {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const newCdWidth = cdWidth - scrollTop;

      cd.style.width = newCdWidth > 0 ? newCdWidth + "px" : 0;
      cd.style.opacity = newCdWidth / cdWidth;
    };

    // Xử lý khi click play
    playBtn.onclick = () => {
      if (_this.isPlaying) {
        audio.pause();
        playPauseBtn.classList.remove("fa-pause");
        playPauseBtn.classList.add("fa-play");
      } else {
        audio.play();
        playPauseBtn.classList.remove("fa-play");
        playPauseBtn.classList.add("fa-pause");
      }
    };

    // // Khi song được play
    audio.onplay = () => {
      _this.isPlaying = true;
      player.classList.add("playing");
      cdThumbAnimate.play();
    };

    // // Khi song pause
    audio.onpause = () => {
      _this.isPlaying = false;
      player.classList.remove("playing");
      cdThumbAnimate.pause();
    };

    // // Khi tiến độ bài hát thay đổi
    audio.ontimeupdate = () => {
      if (audio.duration) {
        const progressPercent = Math.floor(
          (audio.currentTime / audio.duration) * 100
        );
        progress.value = progressPercent;
      }
    };

    // // Xử lý khi tua song
    progress.onchange = function (event) {
      const seekTime = (audio.duration / 100) * event.target.value;
      audio.currentTime = seekTime;
    };

    // Quay về bài hát trước
    prevBtn.onclick = function () {
      _this.prevSong();
      _this.render();
      audio.play();
    };

    // Khi next bài hát
    nextBtn.onclick = function () {
      _this.endNextSong();
      _this.scrollToActiveSong();

      _this.render();
      // if (_this.isRandom) _this.onlySongRandom();
    };

    // Xử lý random bật tắt
    randomBtn.onclick = function (e) {
      _this.isRandom = !_this.isRandom;
      _this.setConfig("isRandom", _this.isRandom);
      randomBtn.classList.toggle("active", _this.isRandom);
    };

    // Xử lý next song khi audio ended
    audio.onended = function () {
      if (_this.isRepeat) {
        audio.play();
      } else {
        _this.endNextSong();
      }
    };

    // Xử lý repeat bật tắt
    repeatBtn.onclick = function (e) {
      _this.isRepeat = !_this.isRepeat;
      _this.setConfig("isRepeat", _this.isRepeat);
      repeatBtn.classList.toggle("active", _this.isRepeat);
    };

    // Xử lý click vào bài hát
    playlist.onclick = function (e) {
      const songNode = e.target.closest(".song:not(.active)");
      if (songNode || e.target.closest(".song .option")) {
        // Xử lý click vào bài hát
        if (songNode) {
          _this.currentIndex = Number(songNode.dataset.index);
          _this.loadCurrentSong();
          audio.play();
          _this.render();
        }

        // Xử lý click vào option
        if (e.target.closest(".song .option")) {
        }
      }
    };
  },

  scrollToActiveSong: function (e) {
    setTimeout(() => {
      $(".song.active").scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 300);
  },

  loadCurrentSong: function () {
    heading.textContent = this.currentSong.name;
    cdThumb.style.backgroundImage = `url(${this.currentSong.image})`;
    audio.src = this.currentSong.path;
  },

  prevSong: function () {
    if (this.currentIndex > 0) this.currentIndex--;
    this.loadCurrentSong();
  },

  nextSong: function () {
    this.currentIndex++;
    if (this.currentIndex >= this.songs.length) {
      this.currentIndex = 0;
    }
    this.loadCurrentSong();

    // this.currentIndex++;
    // if (this.currentIndex === this.songs.length) this.currentIndex = 0;
    // this.loadCurrentSong();
  },

  randomSong: function () {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * this.songs.length);
    } while (newIndex === this.currentIndex);
    this.currentIndex = newIndex;
    this.loadCurrentSong();
  },

  endNextSong: function () {
    if (this.isRandom) {
      this.randomSong();
    }
    this.nextSong();
    audio.play();
    this.render();
  },

  onlySongRandom: function () {
    // if (!this.arrRandomSong.includes(this.currentIndex))
    //   this.arrRandomSong.push(this.currentIndex);
    // else this.randomSong();
    let randomIndex;
    this.arrRandomSong.push(this.currentIndex);
    const songsLength = this.songs.length;
    do {
      randomIndex = Math.floor(Math.random() * this.songs.length);
    } while (!this.arrRandomSong.includes(randomIndex));

    this.currentIndex = randomIndex;
    this.loadCurrentSong();
    audio.play();

    if (this.arrRandomSong.length > songsLength) {
      this.arrRandomSong = [];
    }
    console.log(this.arrRandomSong);
  },

  loadConfig: function () {
    this.isRandom = this.config.isRandom;
    this.isRepeat = this.config.isRepeat;
  },

  start: function () {
    // Tải lại config
    this.loadConfig();

    // Định nghĩa các thuộc tính cho object
    this.defineProperties();

    // Lắng nghe / xử lý các sự kiện (DOM events)
    this.handleEvents();

    // Tải thông tin bài hát đầu tiên vào UI khi chạy ứng dụng
    this.loadCurrentSong();

    // Render playlist
    this.render();

    // Hiển thị trạng thái setting ban đầu
    repeatBtn.classList.toggle("active", this.isRepeat);
    randomBtn.classList.toggle("active", this.isRandom);
  },
};

app.start();
