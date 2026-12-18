/*
 * Project: Clash of Bytes - Practicals 1 to 4 Integration
 * Subjects: Computer Graphics, DSA, COA (Real Assembly) & OOP Java
 * Topic: Application WinMain Entry Point, 60 FPS QPC Game Loop & Window Management
 */
#include "OpenGL_Window.hpp"
#include "CO1_Prac01_OpenGL_Gouraud_Renderer.hpp"
#include "InputManager.hpp"
#include "GameMatch.hpp"
#include <shellapi.h>
#include <vector>
#include <string>
#include <cctype>
#include <cstdlib>

#ifndef GL_BGR_EXT
#define GL_BGR_EXT 0x80E0
#endif

int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nCmdShow) {
    // Dynamically resolve SetProcessDPIAware to remain compatible across all Windows SDKs/compilers
    typedef BOOL (WINAPI *SetProcessDPIAwareFunc)();
    HMODULE hUser32 = GetModuleHandleA("user32.dll");
    if (hUser32) {
        SetProcessDPIAwareFunc setDPIAware = (SetProcessDPIAwareFunc)GetProcAddress(hUser32, "SetProcessDPIAware");
        if (setDPIAware) setDPIAware();
    }

    try {
        const int WINDOW_WIDTH = 1280;
        const int WINDOW_HEIGHT = 720;

        Window window("CLASH OF BYTES [Milestone 1 - Practicals 1 to 4 Edition]", WINDOW_WIDTH, WINDOW_HEIGHT);
        Renderer renderer;
        renderer.init(WINDOW_WIDTH, WINDOW_HEIGHT);

        InputManager inputManager;

        // Parse command line arguments for player character selection & game mode
        int p1Type = 0;
        int p2Type = 1;
        GameMode initialMode = GameMode::REAL_FIGHT; // Authentic arcade fight by default
        std::string p1PlayerName = "Player 1";
        std::string p2PlayerName = "Player 2";
        std::string p1FighterName = "";
        std::string p2FighterName = "";
        int totalRounds = 3;
        float roundTime = 60.0f;
        ArenaTheme initialTheme = ArenaTheme::MANSION;
        std::string capturePath = "";
        int captureAfterFrames = -1;
        bool showSyllabusFromCmd = false;

        auto parseFighterType = [](const std::string& val) -> int {
            if (val.empty()) return 0;
            bool allDigits = true;
            for (char c : val) {
                if (!std::isdigit((unsigned char)c)) {
                    allDigits = false;
                    break;
                }
            }
            if (allDigits) {
                int num = std::atoi(val.c_str());
                return (num % FIGHTER_COUNT + FIGHTER_COUNT) % FIGHTER_COUNT;
            }
            std::string lower = val;
            for (char &c : lower) c = (char)std::tolower((unsigned char)c);
            if (lower.find("warrior") != std::string::npos || lower.find("kenji") != std::string::npos || lower.find("ironclad") != std::string::npos) {
                return FIGHTER_WARRIOR;
            }
            if (lower.find("ninja") != std::string::npos || lower.find("elena") != std::string::npos || lower.find("shadow") != std::string::npos) {
                return FIGHTER_NINJA;
            }
            if (lower.find("cyber") != std::string::npos || lower.find("brawler") != std::string::npos) {
                return FIGHTER_CYBER_BRAWLER;
            }
            if (lower.find("paladin") != std::string::npos || lower.find("aura") != std::string::npos) {
                return FIGHTER_PALADIN;
            }
            if (lower.find("berserker") != std::string::npos || lower.find("blaze") != std::string::npos) {
                return FIGHTER_BERSERKER;
            }
            if (lower.find("gladiator") != std::string::npos || lower.find("titan") != std::string::npos) {
                return FIGHTER_GLADIATOR;
            }
            return 0;
        };

        int argc = 0;
        LPWSTR* argvW = CommandLineToArgvW(GetCommandLineW(), &argc);
        if (argvW) {
            for (int i = 1; i < argc; ++i) {
                std::wstring warg = argvW[i];
                std::string arg(warg.begin(), warg.end());

                if ((arg == "--p1" || arg == "-p1") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    std::string val(valW.begin(), valW.end());
                    p1Type = parseFighterType(val);
                } else if ((arg == "--p2" || arg == "-p2") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    std::string val(valW.begin(), valW.end());
                    p2Type = parseFighterType(val);
                } else if ((arg == "--p1fighter" || arg == "-p1fighter") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    p1FighterName = std::string(valW.begin(), valW.end());
                    p1Type = parseFighterType(p1FighterName);
                } else if ((arg == "--p2fighter" || arg == "-p2fighter") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    p2FighterName = std::string(valW.begin(), valW.end());
                    p2Type = parseFighterType(p2FighterName);
                } else if ((arg == "--p1name" || arg == "-p1name") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    p1PlayerName = std::string(valW.begin(), valW.end());
                } else if ((arg == "--p2name" || arg == "-p2name") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    p2PlayerName = std::string(valW.begin(), valW.end());
                } else if ((arg == "--mode" || arg == "-mode") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    std::string val(valW.begin(), valW.end());
                    for (char &c : val) c = (char)std::tolower((unsigned char)c);
                    if (val.find("tutorial") != std::string::npos) {
                        initialMode = GameMode::TUTORIAL;
                    } else {
                        initialMode = GameMode::REAL_FIGHT;
                    }
                } else if ((arg == "--rounds" || arg == "-rounds") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    totalRounds = _wtoi(valW.c_str());
                    if (totalRounds < 1) totalRounds = 1;
                    if (totalRounds > 5) totalRounds = 5;
                } else if ((arg == "--time" || arg == "-time" || arg == "--timer") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    int parsedTime = _wtoi(valW.c_str());
                    if (parsedTime >= 900) {
                        roundTime = 999.0f;
                    } else if (parsedTime > 0) {
                        roundTime = static_cast<float>(parsedTime);
                    }
                } else if ((arg == "--arena" || arg == "-arena") && i + 1 < argc) {
                    std::wstring valW = argvW[++i];
                    std::string val(valW.begin(), valW.end());
                    for (char &c : val) c = (char)std::tolower((unsigned char)c);
                    if (val.find("dojo") != std::string::npos || val.find("practice") != std::string::npos) {
                        initialTheme = ArenaTheme::PRACTICE_DOJO;
                    } else if (val.find("cyber") != std::string::npos) {
                        initialTheme = ArenaTheme::CYBER_ARENA;
                    } else if (val.find("mansion") != std::string::npos) {
                        initialTheme = ArenaTheme::MANSION;
                    }
                } else if (arg == "--capture" || arg == "-capture") {
                    capturePath = "screenshot_cg_task3.bmp";
                    captureAfterFrames = 45;
                } else if (arg == "--syllabus" || arg == "-syllabus") {
                    showSyllabusFromCmd = true;
                }
            }
            LocalFree(argvW);
        }

        GameMatch match(p1Type, p2Type, initialMode, totalRounds, roundTime, initialTheme);
        match.setPlayerNames(p1PlayerName, p2PlayerName);
        if (showSyllabusFromCmd) {
            match.setShowSyllabusMonitor(true);
        }

        // High-Precision QPC Delta Timing
        LARGE_INTEGER frequency, frameStart, frameEnd;
        QueryPerformanceFrequency(&frequency);
        QueryPerformanceCounter(&frameStart);

        const double TARGET_FRAME_TIME = 1.0 / 60.0;
        int frameCount = 0;

        while (!window.isClosing()) {
            if (!window.processMessages()) break;

            QueryPerformanceCounter(&frameEnd);
            double frameTime = static_cast<double>(frameEnd.QuadPart - frameStart.QuadPart) / frequency.QuadPart;
            frameStart = frameEnd;

            // Clamping delta time
            if (frameTime <= 0.0001 || frameTime > 0.1) {
                frameTime = TARGET_FRAME_TIME;
            }
            float dt = static_cast<float>(frameTime);

            inputManager.update();
            renderer.update(dt);
            match.update(dt, inputManager, renderer);

            renderer.clear(0.04f, 0.04f, 0.07f);
            renderer.beginFrame();
            match.render(renderer);

            // Screenshot Capture (F9 or --capture flag)
            static bool f9WasDown = false;
            bool f9Down = (GetAsyncKeyState(VK_F9) & 0x8000) != 0;
            if ((f9Down && !f9WasDown) || (captureAfterFrames > 0 && frameCount >= captureAfterFrames)) {
                std::string outBmp = capturePath.empty() ? "screenshot_gameplay.bmp" : capturePath;
                std::vector<unsigned char> pixels(WINDOW_WIDTH * WINDOW_HEIGHT * 3);
                glPixelStorei(GL_PACK_ALIGNMENT, 1);
                glReadPixels(0, 0, WINDOW_WIDTH, WINDOW_HEIGHT, GL_BGR_EXT, GL_UNSIGNED_BYTE, pixels.data());

                BITMAPFILEHEADER bfh;
                BITMAPINFOHEADER bih;
                memset(&bfh, 0, sizeof(bfh));
                memset(&bih, 0, sizeof(bih));

                bfh.bfType = 0x4D42; // "BM"
                bfh.bfSize = sizeof(BITMAPFILEHEADER) + sizeof(BITMAPINFOHEADER) + WINDOW_WIDTH * WINDOW_HEIGHT * 3;
                bfh.bfOffBits = sizeof(BITMAPFILEHEADER) + sizeof(BITMAPINFOHEADER);

                bih.biSize = sizeof(BITMAPINFOHEADER);
                bih.biWidth = WINDOW_WIDTH;
                bih.biHeight = WINDOW_HEIGHT;
                bih.biPlanes = 1;
                bih.biBitCount = 24;
                bih.biCompression = BI_RGB;
                bih.biSizeImage = WINDOW_WIDTH * WINDOW_HEIGHT * 3;

                FILE* f = fopen(outBmp.c_str(), "wb");
                if (f) {
                    fwrite(&bfh, sizeof(bfh), 1, f);
                    fwrite(&bih, sizeof(bih), 1, f);
                    fwrite(pixels.data(), 1, WINDOW_WIDTH * WINDOW_HEIGHT * 3, f);
                    fclose(f);
                }

                if (captureAfterFrames > 0) {
                    renderer.endFrame(window.getHDC());
                    break; // Automated capture complete
                }
            }
            f9WasDown = f9Down;
            frameCount++;

            renderer.endFrame(window.getHDC());

            // 60 FPS frame throttle
            QueryPerformanceCounter(&frameEnd);
            double workTime = static_cast<double>(frameEnd.QuadPart - frameStart.QuadPart) / frequency.QuadPart;
            if (workTime < TARGET_FRAME_TIME) {
                DWORD sleepMs = static_cast<DWORD>((TARGET_FRAME_TIME - workTime) * 1000.0);
                if (sleepMs > 0) Sleep(sleepMs);
            }
        }
    } catch (const std::exception& ex) {
        MessageBoxA(NULL, ex.what(), "Game Runtime Error", MB_ICONERROR | MB_OK);
        return 1;
    }

    return 0;
}
