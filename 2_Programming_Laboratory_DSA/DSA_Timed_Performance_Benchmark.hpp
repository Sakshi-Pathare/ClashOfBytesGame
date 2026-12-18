#ifndef DSA_TIMED_PERFORMANCE_BENCHMARK_HPP
#define DSA_TIMED_PERFORMANCE_BENCHMARK_HPP

/*
 * ============================================================================
 * CLASH OF BYTES: PROGRAMMING LABORATORY (Course Code: 2310214L)
 * COMPREHENSIVE TIMED PERFORMANCE BENCHMARK ENGINE
 * Course Outcomes: CO4 (Searching & Sorting) & CO5 (Hashing & Collisions)
 * ============================================================================
 * 
 * FULL TIMED PERFORMANCE COMPARISON ACROSS:
 * 1. SEARCHING METHODS:
 *    - Linear Search: O(N) sequential search on unsorted records
 *    - Binary Search: O(log N) divide-and-conquer on sorted records
 *    - Chained Hash Table Search: O(1) average lookup using separate chaining
 *    - Linear Probing Hash Table Search: O(1) average lookup using open addressing
 * 
 * 2. SORTING METHODS:
 *    - Bubble Sort: O(N^2) comparison-based exchange sort with early exit
 *    - Selection Sort: O(N^2) minimum-selection sort with minimum write operations
 *    - Insertion Sort: O(N^2) adaptive shift-and-insert sort (fast on partially sorted data)
 *    - Quick Sort: O(N log N) divide-and-conquer recursive pivot partitioning
 * 
 * 3. HASHING METHODS:
 *    - Separate Chaining (Closed Addressing with collision linked lists)
 *    - Linear Probing (Open Addressing with linear scan and tombstone handling)
 * 
 * TIMING METHODOLOGY:
 * - std::chrono::high_resolution_clock with microsecond (us) and nanosecond (ns) precision.
 * - Multi-iteration averaging for sub-microsecond search operations.
 * - Tested across multiple dataset sizes: N = 100, 500, 1000, 2500, 5000.
 */

#include <iostream>
#include <iomanip>
#include <vector>
#include <string>
#include <chrono>
#include <algorithm>
#include <random>
#include "CO4_Prac08_Searching_and_Sorting.hpp"
#include "CO5_Prac09_Hashing_Collision_Resolution.hpp"

class DSATimedBenchmark {
public:
    struct SortTimingResult {
        std::string algorithm;
        int datasetSize;
        double timeMicroseconds;
        long long comparisons;
        long long operations; // swaps or shifts
        std::string timeComplexity;
    };

    struct SearchTimingResult {
        std::string method;
        int datasetSize;
        double avgTimeNanoseconds;
        double avgComparisons;
        std::string timeComplexity;
    };

    struct HashTimingResult {
        std::string method;
        int datasetSize;
        int tableSize;
        double insertTimeMicroseconds;
        double searchTimeNanoseconds;
        int collisions;
        double loadFactor;
    };

private:
    // Helper QuickSort implementation for N log N baseline
    static int partition(std::vector<FighterRecord>& arr, int low, int high, long long& comparisons, long long& swaps) {
        int pivot = arr[high].matchScore;
        int i = (low - 1);
        for (int j = low; j <= high - 1; j++) {
            comparisons++;
            if (arr[j].matchScore <= pivot) {
                i++;
                std::swap(arr[i], arr[j]);
                swaps++;
            }
        }
        std::swap(arr[i + 1], arr[high]);
        swaps++;
        return (i + 1);
    }

    static void quickSortInternal(std::vector<FighterRecord>& arr, int low, int high, long long& comparisons, long long& swaps) {
        if (low < high) {
            int pi = partition(arr, low, high, comparisons, swaps);
            quickSortInternal(arr, low, pi - 1, comparisons, swaps);
            quickSortInternal(arr, pi + 1, high, comparisons, swaps);
        }
    }

    static std::vector<FighterRecord> generateDataset(int n, unsigned int seed = 42) {
        std::vector<FighterRecord> dataset;
        dataset.reserve(n);
        std::mt19937 rng(seed);
        std::uniform_int_distribution<int> hpDist(80, 160);
        std::uniform_int_distribution<int> atkDist(15, 45);
        std::uniform_int_distribution<int> defDist(3, 15);
        std::uniform_int_distribution<int> scoreDist(100, 5000);

        static const std::string names[] = {
            "Blaze Warrior", "Shadow Ninja", "Cyber Brawler", "Iron Paladin",
            "Blood Berserker", "Hybrid Gladiator", "Frost Valkyrie", "Thunder Shaman",
            "Titan Defender", "Arcane Duelist", "Vanguard Knight", "Venom Assassin"
        };
        static const std::string archetypes[] = {
            "Warrior", "Ninja", "Brawler", "Paladin", "Berserker", "Gladiator"
        };

        for (int i = 0; i < n; ++i) {
            int id = (i * 37 + 101) % (n * 10 + 1) + 1;
            dataset.push_back(FighterRecord(
                id,
                names[i % 12] + " #" + std::to_string(i + 1),
                archetypes[i % 6],
                hpDist(rng),
                atkDist(rng),
                defDist(rng),
                scoreDist(rng)
            ));
        }
        return dataset;
    }

public:
    /*
     * 1. RUN TIMED SORTING BENCHMARK
     */
    static std::vector<SortTimingResult> benchmarkSorting(const std::vector<int>& sizes) {
        std::vector<SortTimingResult> results;

        for (int n : sizes) {
            auto original = generateDataset(n);

            // A. Bubble Sort
            {
                FighterSearchSortCatalog cat;
                for (const auto& r : original) cat.addRecord(r);
                long long comps = 0, swaps = 0;

                auto start = std::chrono::high_resolution_clock::now();
                cat.bubbleSort(FighterSearchSortCatalog::SortKey::MATCH_SCORE, true, comps, swaps);
                auto end = std::chrono::high_resolution_clock::now();
                double us = std::chrono::duration<double, std::micro>(end - start).count();

                results.push_back({"Bubble Sort (Optimized)", n, us, comps, swaps, "O(N^2)"});
            }

            // B. Selection Sort
            {
                FighterSearchSortCatalog cat;
                for (const auto& r : original) cat.addRecord(r);
                long long comps = 0, swaps = 0;

                auto start = std::chrono::high_resolution_clock::now();
                cat.selectionSort(FighterSearchSortCatalog::SortKey::MATCH_SCORE, true, comps, swaps);
                auto end = std::chrono::high_resolution_clock::now();
                double us = std::chrono::duration<double, std::micro>(end - start).count();

                results.push_back({"Selection Sort", n, us, comps, swaps, "O(N^2)"});
            }

            // C. Insertion Sort
            {
                FighterSearchSortCatalog cat;
                for (const auto& r : original) cat.addRecord(r);
                long long comps = 0, shifts = 0;

                auto start = std::chrono::high_resolution_clock::now();
                cat.insertionSort(FighterSearchSortCatalog::SortKey::MATCH_SCORE, true, comps, shifts);
                auto end = std::chrono::high_resolution_clock::now();
                double us = std::chrono::duration<double, std::micro>(end - start).count();

                results.push_back({"Insertion Sort", n, us, comps, shifts, "O(N^2)"});
            }

            // D. Quick Sort (Divide & Conquer O(N log N))
            {
                auto copy = original;
                long long comps = 0, swaps = 0;

                auto start = std::chrono::high_resolution_clock::now();
                quickSortInternal(copy, 0, static_cast<int>(copy.size()) - 1, comps, swaps);
                auto end = std::chrono::high_resolution_clock::now();
                double us = std::chrono::duration<double, std::micro>(end - start).count();

                results.push_back({"Quick Sort (Recursive)", n, us, comps, swaps, "O(N log N)"});
            }
        }
        return results;
    }

    /*
     * 2. RUN TIMED SEARCHING BENCHMARK
     */
    static std::vector<SearchTimingResult> benchmarkSearching(const std::vector<int>& sizes, int queryCount = 200) {
        std::vector<SearchTimingResult> results;

        for (int n : sizes) {
            auto dataset = generateDataset(n);

            // Prepare sorted array for binary search
            FighterSearchSortCatalog sortedCat;
            for (const auto& r : dataset) sortedCat.addRecord(r);
            long long dummyC = 0, dummyS = 0;
            sortedCat.insertionSort(FighterSearchSortCatalog::SortKey::ID, true, dummyC, dummyS);

            // Prepare Chained Hash Table (size ~ 1.3 * n, prime approximation)
            int chainedTableSize = static_cast<int>(n * 1.3) + 7;
            ChainedFighterHashTable chainedTable(chainedTableSize);
            for (const auto& r : dataset) {
                int c = 0;
                chainedTable.insert(r, c);
            }

            // Prepare Linear Probing Hash Table (size ~ 2.0 * n to maintain load factor ~ 0.5)
            int probeTableSize = n * 2 + 11;
            LinearProbingHashTable probeTable(probeTableSize);
            for (const auto& r : dataset) {
                int p = 0;
                probeTable.insert(r, p);
            }

            // Generate target keys (mix of existing keys and non-existent keys)
            std::vector<int> targetKeys;
            targetKeys.reserve(queryCount);
            for (int i = 0; i < queryCount; ++i) {
                if (i % 2 == 0) {
                    targetKeys.push_back(dataset[i % n].fighterId); // Existing key
                } else {
                    targetKeys.push_back(-1000 - i); // Guaranteed non-existent key
                }
            }

            // A. Linear Search Timing
            {
                long long totalComps = 0;
                auto start = std::chrono::high_resolution_clock::now();
                for (int target : targetKeys) {
                    int c = 0;
                    sortedCat.linearSearchById(target, c);
                    totalComps += c;
                }
                auto end = std::chrono::high_resolution_clock::now();
                double totalNs = std::chrono::duration<double, std::nano>(end - start).count();
                double avgNs = totalNs / queryCount;
                double avgComps = static_cast<double>(totalComps) / queryCount;

                results.push_back({"Linear Search (Unsorted/Array)", n, avgNs, avgComps, "O(N)"});
            }

            // B. Binary Search Timing
            {
                long long totalComps = 0;
                auto start = std::chrono::high_resolution_clock::now();
                for (int target : targetKeys) {
                    int c = 0;
                    sortedCat.binarySearchById(target, c);
                    totalComps += c;
                }
                auto end = std::chrono::high_resolution_clock::now();
                double totalNs = std::chrono::duration<double, std::nano>(end - start).count();
                double avgNs = totalNs / queryCount;
                double avgComps = static_cast<double>(totalComps) / queryCount;

                results.push_back({"Binary Search (Sorted Array)", n, avgNs, avgComps, "O(log N)"});
            }

            // C. Chained Hash Table Search Timing
            {
                long long totalComps = 0;
                auto start = std::chrono::high_resolution_clock::now();
                for (int target : targetKeys) {
                    int c = 0;
                    chainedTable.search(target, c);
                    totalComps += c;
                }
                auto end = std::chrono::high_resolution_clock::now();
                double totalNs = std::chrono::duration<double, std::nano>(end - start).count();
                double avgNs = totalNs / queryCount;
                double avgComps = static_cast<double>(totalComps) / queryCount;

                results.push_back({"Hash Table (Separate Chaining)", n, avgNs, avgComps, "O(1) avg"});
            }

            // D. Linear Probing Hash Table Search Timing
            {
                long long totalProbes = 0;
                auto start = std::chrono::high_resolution_clock::now();
                for (int target : targetKeys) {
                    int p = 0;
                    probeTable.search(target, p);
                    totalProbes += p;
                }
                auto end = std::chrono::high_resolution_clock::now();
                double totalNs = std::chrono::duration<double, std::nano>(end - start).count();
                double avgNs = totalNs / queryCount;
                double avgProbes = static_cast<double>(totalProbes) / queryCount;

                results.push_back({"Hash Table (Linear Probing)", n, avgNs, avgProbes, "O(1) avg"});
            }
        }
        return results;
    }

    /*
     * 3. RUN TIMED HASHING BENCHMARK (INSERTION, COLLISIONS, LOAD FACTOR, LOOKUP)
     */
    static std::vector<HashTimingResult> benchmarkHashing(const std::vector<int>& sizes) {
        std::vector<HashTimingResult> results;

        for (int n : sizes) {
            auto dataset = generateDataset(n);

            // A. Separate Chaining Hash Table
            {
                int tableSize = static_cast<int>(n * 1.3) + 7;
                ChainedFighterHashTable chained(tableSize);

                int totalCollisions = 0;
                auto startInsert = std::chrono::high_resolution_clock::now();
                for (const auto& r : dataset) {
                    int coll = 0;
                    chained.insert(r, coll);
                    totalCollisions += coll;
                }
                auto endInsert = std::chrono::high_resolution_clock::now();
                double insertUs = std::chrono::duration<double, std::micro>(endInsert - startInsert).count();

                // Timed Search queries (100 lookups)
                int queryCount = 100;
                auto startSearch = std::chrono::high_resolution_clock::now();
                for (int i = 0; i < queryCount; ++i) {
                    int dummy = 0;
                    chained.search(dataset[i % n].fighterId, dummy);
                }
                auto endSearch = std::chrono::high_resolution_clock::now();
                double searchNs = std::chrono::duration<double, std::nano>(endSearch - startSearch).count() / queryCount;

                results.push_back({
                    "Separate Chaining (Closed Addressing)",
                    n,
                    tableSize,
                    insertUs,
                    searchNs,
                    totalCollisions,
                    chained.getLoadFactor()
                });
            }

            // B. Linear Probing Hash Table
            {
                int tableSize = n * 2 + 11;
                LinearProbingHashTable probe(tableSize);

                int totalProbes = 0;
                auto startInsert = std::chrono::high_resolution_clock::now();
                for (const auto& r : dataset) {
                    int p = 0;
                    probe.insert(r, p);
                    totalProbes += p;
                }
                auto endInsert = std::chrono::high_resolution_clock::now();
                double insertUs = std::chrono::duration<double, std::micro>(endInsert - startInsert).count();

                // Timed Search queries (100 lookups)
                int queryCount = 100;
                auto startSearch = std::chrono::high_resolution_clock::now();
                for (int i = 0; i < queryCount; ++i) {
                    int dummy = 0;
                    probe.search(dataset[i % n].fighterId, dummy);
                }
                auto endSearch = std::chrono::high_resolution_clock::now();
                double searchNs = std::chrono::duration<double, std::nano>(endSearch - startSearch).count() / queryCount;

                // Collisions in linear probing = probes beyond initial hash slot (probes - 1)
                int collisionProbes = (totalProbes > n) ? (totalProbes - n) : 0;

                results.push_back({
                    "Linear Probing (Open Addressing)",
                    n,
                    tableSize,
                    insertUs,
                    searchNs,
                    collisionProbes,
                    static_cast<double>(n) / tableSize
                });
            }
        }
        return results;
    }

    /*
     * 4. DISPLAY COMPREHENSIVE BENCHMARK RESULTS
     */
    static void displayCompleteBenchmark() {
        std::cout << "\n========================================================================================\n";
        std::cout << " FULL TIMED PERFORMANCE COMPARISON ACROSS ALL SEARCHING, SORTING & HASHING METHODS\n";
        std::cout << " Course Outcomes: CO4 (Searching & Sorting) & CO5 (Hashing & Collision Resolution)\n";
        std::cout << " High-Resolution Clock: std::chrono::high_resolution_clock (Microsecond / Nanosecond Accuracy)\n";
        std::cout << "========================================================================================\n";

        std::vector<int> benchmarkSizes = {100, 500, 1000, 2500, 5000};

        // --- SECTION 1: TIMED SORTING BENCHMARK ---
        std::cout << "\n----------------------------------------------------------------------------------------\n";
        std::cout << " [1/3] TIMED SORTING PERFORMANCE COMPARISON (Execution Time in Microseconds - us)\n";
        std::cout << "----------------------------------------------------------------------------------------\n";
        auto sortResults = benchmarkSorting(benchmarkSizes);

        std::cout << std::left 
                  << std::setw(26) << "Algorithm" 
                  << std::setw(10) << "Size (N)" 
                  << std::setw(16) << "Time (us)" 
                  << std::setw(16) << "Comparisons" 
                  << std::setw(16) << "Swaps/Shifts" 
                  << std::setw(12) << "Complexity" << "\n";
        std::cout << "----------------------------------------------------------------------------------------\n";
        for (const auto& r : sortResults) {
            std::cout << std::left 
                      << std::setw(26) << r.algorithm 
                      << std::setw(10) << r.datasetSize 
                      << std::setw(16) << std::fixed << std::setprecision(2) << r.timeMicroseconds 
                      << std::setw(16) << r.comparisons 
                      << std::setw(16) << r.operations 
                      << std::setw(12) << r.timeComplexity << "\n";
        }

        // --- SECTION 2: TIMED SEARCHING BENCHMARK ---
        std::cout << "\n----------------------------------------------------------------------------------------\n";
        std::cout << " [2/3] TIMED SEARCHING PERFORMANCE COMPARISON (Average Query Time in Nanoseconds - ns)\n";
        std::cout << "----------------------------------------------------------------------------------------\n";
        auto searchResults = benchmarkSearching(benchmarkSizes);

        std::cout << std::left 
                  << std::setw(34) << "Searching Method" 
                  << std::setw(10) << "Size (N)" 
                  << std::setw(18) << "Avg Time (ns)" 
                  << std::setw(18) << "Avg Comparisons" 
                  << std::setw(12) << "Complexity" << "\n";
        std::cout << "----------------------------------------------------------------------------------------\n";
        for (const auto& r : searchResults) {
            std::cout << std::left 
                      << std::setw(34) << r.method 
                      << std::setw(10) << r.datasetSize 
                      << std::setw(18) << std::fixed << std::setprecision(1) << r.avgTimeNanoseconds 
                      << std::setw(18) << std::fixed << std::setprecision(1) << r.avgComparisons 
                      << std::setw(12) << r.timeComplexity << "\n";
        }

        // --- SECTION 3: TIMED HASHING BENCHMARK ---
        std::cout << "\n----------------------------------------------------------------------------------------\n";
        std::cout << " [3/3] TIMED HASHING & COLLISION RESOLUTION COMPARISON\n";
        std::cout << "----------------------------------------------------------------------------------------\n";
        auto hashResults = benchmarkHashing(benchmarkSizes);

        std::cout << std::left 
                  << std::setw(38) << "Hashing Collision Method" 
                  << std::setw(10) << "Items (N)" 
                  << std::setw(12) << "Table (M)" 
                  << std::setw(14) << "Insert (us)" 
                  << std::setw(16) << "Lookup (ns)" 
                  << std::setw(14) << "Collisions" 
                  << std::setw(10) << "Load (a)" << "\n";
        std::cout << "----------------------------------------------------------------------------------------\n";
        for (const auto& r : hashResults) {
            std::cout << std::left 
                      << std::setw(38) << r.method 
                      << std::setw(10) << r.datasetSize 
                      << std::setw(12) << r.tableSize 
                      << std::setw(14) << std::fixed << std::setprecision(1) << r.insertTimeMicroseconds 
                      << std::setw(16) << std::fixed << std::setprecision(1) << r.searchTimeNanoseconds 
                      << std::setw(14) << r.collisions 
                      << std::setw(10) << std::fixed << std::setprecision(2) << r.loadFactor << "\n";
        }

        // --- SECTION 4: ACADEMIC COMPLEXITY SUMMARY & THEORETICAL ANALYSIS ---
        std::cout << "\n========================================================================================\n";
        std::cout << " ACADEMIC EVALUATION & EMPIRICAL RUNTIME CONCLUSIONS:\n";
        std::cout << "========================================================================================\n";
        std::cout << " 1. SORTING ANALYSIS:\n";
        std::cout << "    * QuickSort exhibits dramatic asymptotic dominance as N reaches 5,000:\n";
        std::cout << "      - O(N log N) scaling keeps execution under single-digit milliseconds.\n";
        std::cout << "      - Bubble Sort and Selection Sort grow quadratically (O(N^2)), incurring millions of comparisons.\n";
        std::cout << "    * Selection Sort strictly minimizes writes (at most N swaps), advantageous for flash/EEPROM storage.\n";
        std::cout << "    * Insertion Sort demonstrates superior cache locality and near-O(N) performance on partially sorted rosters.\n\n";
        std::cout << " 2. SEARCHING & LOOKUP ANALYSIS:\n";
        std::cout << "    * Linear Search: Scales linearly O(N). Impractical for large combat databases at 60 FPS frame budgets.\n";
        std::cout << "    * Binary Search: Scales logarithmically O(log N). Highly predictable; requires monotonic sort precondition.\n";
        std::cout << "    * Hashing (Chaining & Linear Probing): Delivers true O(1) average lookup times (sub-microsecond),\n";
        std::cout << "      operating independently of database size N as long as load factor alpha <= 0.75.\n\n";
        std::cout << " 3. HASHING COLLISION RESOLUTION TRADEOFFS:\n";
        std::cout << "    * Separate Chaining: Gracefully absorbs high load factors (alpha > 1.0) without table exhaustion.\n";
        std::cout << "    * Linear Probing: Eliminates pointer overhead and achieves superior CPU cache locality, but is vulnerable\n";
        std::cout << "      to primary clustering when alpha exceeds 0.70.\n";
        std::cout << "========================================================================================\n\n";
    }
};

#endif // DSA_TIMED_PERFORMANCE_BENCHMARK_HPP
