#ifndef CO2_PRAC02B_LINKEDLIST_FIGHTER_MOVE_CATALOG_HPP
#define CO2_PRAC02B_LINKEDLIST_FIGHTER_MOVE_CATALOG_HPP

#include <iostream>
#include <iomanip>
#include <string>
#include "CO1_Prac01_1D_Arrays_Fighter_Move_Catalog.hpp"

/*
 * Subject: Programming Laboratory (Data Structures & Algorithms)
 * Course Outcome: CO2 | Practical 02B & Task 2
 * Topic: REPLACING CO1 1D ARRAY CATALOG WITH A DYNAMIC LINKED LIST CATALOG
 * 
 * ACADEMIC & THEORETICAL JUSTIFICATION (TASK 2 SYLLABUS ALIGNMENT):
 * 1. LIMITATION OF CO1 1D ARRAY:
 *    - Static capacity: Fixed at compile-time (e.g. MAX_MOVES = 16).
 *    - Overflow hazard: If fighters learn new combo moves (> 16), the array rejects inserts.
 *    - Deletion overhead: Deleting an element requires shifting all subsequent elements left,
 *      resulting in O(N) memory copies.
 *    - Internal fragmentation: Unused array slots waste memory when only a few moves are active.
 *
 * 2. ADVANTAGES OF CO2 LINKED LIST REPLACEMENT:
 *    - Dynamic capacity: Nodes are allocated on heap demand (O(1) memory growth). No artificial cap.
 *    - Efficient insertion/deletion: Inserting or removing moves only requires updating node pointers
 *      (next pointers) without memory block copying or shifting elements (O(1) after node location).
 *    - Memory efficiency: Allocates exactly as many nodes as there are active moves.
 *
 * 3. TRADE-OFFS RECOGNIZED:
 *    - Traversal / Search: Linked list requires pointer chasing (O(N)), losing CPU cache prefetching
 *      and random indexed access (no O(1) array[i]).
 *    - Per-node overhead: Each node stores an extra pointer (8 bytes on 64-bit systems).
 */

struct MoveNode {
    MoveData data;
    MoveNode* next;

    MoveNode(const MoveData& d) : data(d), next(nullptr) {}
    MoveNode(int id, const std::string& name, int dmg, int startup, int recovery)
        : data{id, name, dmg, startup, recovery}, next(nullptr) {}
};

class LinkedListMoveCatalog {
private:
    MoveNode* head;
    MoveNode* tail;
    int count;

public:
    LinkedListMoveCatalog() : head(nullptr), tail(nullptr), count(0) {
        // Pre-populate standard fighting game moves (same initial moves as CO1)
        insertMove(1, "Jab Punch", 10, 4, 8);
        insertMove(2, "Heavy Kick", 16, 7, 12);
        insertMove(3, "Special Art", 28, 12, 20);
        insertMove(4, "Sweep Kick", 14, 6, 14);
    }

    ~LinkedListMoveCatalog() {
        clear();
    }

    void clear() {
        MoveNode* curr = head;
        while (curr != nullptr) {
            MoveNode* temp = curr;
            curr = curr->next;
            delete temp;
        }
        head = nullptr;
        tail = nullptr;
        count = 0;
    }

    // Insert at tail - O(1) time complexity with tail pointer (Dynamic allocation, no MAX_MOVES limit!)
    bool insertMove(int id, const std::string& name, int dmg, int startup, int recovery) {
        // Prevent duplicate move IDs
        if (getMove(id) != nullptr) return false;

        MoveNode* newNode = new MoveNode(id, name, dmg, startup, recovery);
        if (head == nullptr) {
            head = tail = newNode;
        } else {
            tail->next = newNode;
            tail = newNode;
        }
        count++;
        return true;
    }

    // Insert at head - O(1)
    void insertFront(int id, const std::string& name, int dmg, int startup, int recovery) {
        MoveNode* newNode = new MoveNode(id, name, dmg, startup, recovery);
        newNode->next = head;
        head = newNode;
        if (tail == nullptr) tail = head;
        count++;
    }

    // Update move damage - O(N) traversal, in-place update
    bool updateMoveDamage(int id, int newDmg) {
        MoveNode* curr = head;
        while (curr != nullptr) {
            if (curr->data.moveId == id) {
                curr->data.damage = newDmg;
                return true;
            }
            curr = curr->next;
        }
        return false;
    }

    // Delete move - O(1) pointer unlinking once found, NO element shifting!
    bool deleteMove(int id) {
        if (head == nullptr) return false;

        // Head deletion
        if (head->data.moveId == id) {
            MoveNode* temp = head;
            head = head->next;
            if (head == nullptr) tail = nullptr;
            delete temp;
            count--;
            return true;
        }

        // Mid/Tail deletion
        MoveNode* prev = head;
        while (prev->next != nullptr && prev->next->data.moveId != id) {
            prev = prev->next;
        }

        if (prev->next == nullptr) return false; // Not found

        MoveNode* target = prev->next;
        prev->next = target->next;
        if (target == tail) {
            tail = prev;
        }
        delete target;
        count--;
        return true;
    }

    // Search by ID - O(N)
    const MoveData* getMove(int id) const {
        MoveNode* curr = head;
        while (curr != nullptr) {
            if (curr->data.moveId == id) {
                return &(curr->data);
            }
            curr = curr->next;
        }
        return nullptr;
    }

    int getMoveCount() const {
        return count;
    }

    void displayCatalog(const std::string& title = "LINKED LIST FIGHTER MOVE CATALOG") const {
        std::cout << "\n========================================================================================\n";
        std::cout << " " << title << " (Dynamic Node Count: " << count << ")\n";
        std::cout << " Pointer Chain: Head [" << (head ? head->data.name : "NULL") 
                  << "] -> Tail [" << (tail ? tail->data.name : "NULL") << "]\n";
        std::cout << "========================================================================================\n";
        std::cout << std::left 
                  << std::setw(6)  << "ID" 
                  << std::setw(20) << "Move Name" 
                  << std::setw(12) << "Damage" 
                  << std::setw(12) << "Startup (f)" 
                  << std::setw(14) << "Recovery (f)" 
                  << std::setw(18) << "Memory Address" << "\n";
        std::cout << "----------------------------------------------------------------------------------------\n";
        MoveNode* curr = head;
        while (curr != nullptr) {
            std::cout << std::left 
                      << std::setw(6)  << curr->data.moveId 
                      << std::setw(20) << curr->data.name 
                      << std::setw(12) << curr->data.damage 
                      << std::setw(12) << curr->data.startupFrames 
                      << std::setw(14) << curr->data.recoveryFrames 
                      << std::setw(18) << curr << "\n";
            curr = curr->next;
        }
        std::cout << "========================================================================================\n";
    }
};

#endif // CO2_PRAC02B_LINKEDLIST_FIGHTER_MOVE_CATALOG_HPP
