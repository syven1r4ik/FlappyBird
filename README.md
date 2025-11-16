# 🐦 Flappy Bird — React Native & Skia

Welcome to **Flappy Bird**, a fast, smooth, and fully customizable mobile game built with **React Native**, **Reanimated**, **Skia**, and **Gesture Handler**.

This project includes polished animations, sound effects, skins, score tracking, and a classic Flappy Bird gameplay experience.

---

## 🚀 Features

- 🎮 Fully implemented Flappy Bird gameplay  
- 🎨 Support for custom bird skins, backgrounds, and pipe themes  
- 🖼 Rendering powered by **@shopify/react-native-skia**  
- ⚡ Smooth physics (gravity, jumps, collisions)  
- 🎵 Sound effects: jump, point, die + lobby music  
- 🏆 Local score system (top score + total score)  
- 📱 Gesture control using **react-native-gesture-handler**  
- 🌙 Automatic Android navigation bar hiding  
- 🔢 Custom digit rendering using sprite numbers  
- 🔄 Pipe movement animation with increasing difficulty  
- 🧠 Clean AABB collision detection logic  

---

## 🕹 Controls

| Action | Description |
|--------|-------------|
| **Tap anywhere** | Make the bird jump |
| **Tap after death** | Restart the game |
| **Volume icon (top-left)** | Mute/unmute audio |

---

## 📦 Tech Stack

- **React Native**
- **React Native Skia**
- **React Native Reanimated**
- **React Navigation**
- **Expo (Audio, Navigation Bar, LinearGradient)**
- **Gesture Handler**

---

## 🧩 Game Logic Overview

### 🐦 Bird Physics
- Gravity pulls the bird down each frame
- Jump force applied on tap
- Rotation depends on bird velocity (smooth tilt animation)

### 🚧 Pipes
- Pipes move left continuously  
- When leaving the screen → reset to right side  
- Random vertical offset each cycle  
- Speed scales with score

### 💥 Collisions
- AABB detection between:
  - Bird and top pipe  
  - Bird and bottom pipe  
  - Bird and ground  
  - Bird and ceiling  

### 🏆 Score System
- Score increases when the bird passes pipes  
- Top score and total accumulated score are saved  
- Score rendered via sprite digits

---

## 🖥 Screenshots 
<p align="center">
  <img src="./assets/screenshots/screen1.jpg" width="250"/>
  <img src="./assets/screenshots/screen2.jpg" width="250"/>
  <img src="./assets/screenshots/screen3.jpg" width="250"/>
  <img src="./assets/screenshots/screen4.jpg" width="250"/>
  <img src="./assets/screenshots/screen5.jpg" width="250"/>
  <img src="./assets/screenshots/screen6.jpg" width="250"/>
  <img src="./assets/screenshots/screen7.jpg" width="250"/>
  <img src="./assets/screenshots/screen8.jpg" width="250"/>
</p>

---

## ▶️ Run the Project

```sh
npm install
npx expo start
```
## 📜 License

This project is released under the MIT License.