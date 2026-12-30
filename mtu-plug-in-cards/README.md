# MTU plug-in card catalogue

MCS-5, ECS-5, BlueLine and BlueVision. The Excel file beside this one holds the same data plus part-number lookup, all card pins, LEDs, fuses, and the LOP 8 and LOP 13 / 14 pins. **Start with `MTU_plug-in_cards_MASTER.pdf`:** it holds everything in one file, with drawings. `MTU_card_data_sheets.pdf` is the shorter version with only the card and panel pages.

**How sure:** *MTU document* = read in an MTU manual. *Repair-shop data sheet* = Restoretronic, not MTU. *Search extract only* = the document itself could not be opened. *Not confirmed* = card and part number exist, function not found.

## Cards inside each LOP

### LOP 1 (MCS-5 / ECS-5)

Classified. Two PIMs inside: LCU (address A010) and LMU (A020). [Source](https://restoretronicshop.com/en/2767-2-2/)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| CIB 3 | Connection interface board | 5045307497, X00E50202703 | Repair-shop data sheet |
| MPU 23 | Processor, one in each PIM | 5045306297, 5045306992, 5045308797, 5045308797/S0002, 5045308797/S0013, 5045308797/S0014, 5295307812/S0001, 5295308212, 5295308212/S0001, 5295308212/S0004, X00E50200664/S0001, 5045300197, 5045300297, X00E50200664 | MTU document |
| BIB | Binary inputs (type number not stated) |  | Repair-shop data sheet |
| AIB | Analog inputs (type number not stated) |  | Repair-shop data sheet |
| BOB | Binary outputs (type number not stated) |  | Repair-shop data sheet |
| SAB | Sensor / actuator bus (type number not stated) |  | Repair-shop data sheet |

Panel part numbers: X00E50205614/S0006, 5185300885, 5185301185, 5185301585, 5185309684/S0001

### LOP 5 (ECS-183)

With or without display. Without display it also has SIB 2. [Source](https://restoretronicshop.com/en/sistemas/lop5-con-display-en/)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| LMB 1 | Motherboard | 5275307812 | Repair-shop data sheet |
| MPU 29 | Processor | 5295308312, 5295308312/S0001, 5295308312/S0002, 5295309612, 5295309612/S0001, 5295309612/S0002, X00019872, X00019872/S0001, X00E50206565, X00E50206565/S0002, X00E50206571/S0001, X00E50209963, X00E50209963/S0001, X00E50209986, X00E50206571, X00E50209986/S0001, X00E50214731, X00E50214731/S0001, X00E50214728/S0001 | Repair-shop data sheet |
| MEM 5 | Data module on MPU 29 | 5005316874, 5295307212 | Repair-shop data sheet |
| ECB 9 | Engine control | 5275304660, 5275304660/E0001, 5275304660/E0003, 5275307312, X00E50206625, X00E50209336 | Repair-shop data sheet |
| CRB 1 | CAN repeater | 5275307712, 5275308812, 5275302713, 5275302613, X00E50211223 | Repair-shop data sheet |
| DIB 1 | LOP board | 5275308212 | Repair-shop data sheet |
| LRB 1 | LOP board | 5275308012 | Repair-shop data sheet |
| PSB 4 | Power supply | 5275307912, X00E50200228, X00E50209031 | Repair-shop data sheet |
| SIB 2 | Service interface (version without display only) | 5275308112 | Repair-shop data sheet |

Panel part numbers: 5185300393, 5185301493, 5185300193, 5185301193

### LOP 6 (BlueLine)

No display; service interface with start / stop and emergency stop on the door. [Source](https://www.scribd.com/document/240948257/mtu)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| LMB 3 | Motherboard | 5275309012, 5275300813, X00E50209588 | MTU document |
| MPU 29 | Processor | 5295308312, 5295308312/S0001, 5295308312/S0002, 5295309612, 5295309612/S0001, 5295309612/S0002, X00019872, X00019872/S0001, X00E50206565, X00E50206565/S0002, X00E50206571/S0001, X00E50209963, X00E50209963/S0001, X00E50209986, X00E50206571, X00E50209986/S0001, X00E50214731, X00E50214731/S0001, X00E50214728/S0001 | MTU document |
| MEM 5 | Data module on MPU 29 | 5005316874, 5295307212 | MTU document |
| AIB 1 | Slot 1: analog inputs | 5045307592, 5295309312, X00E50209721 | MTU document |
| BIB 1 | Slots 2, 3 and 4: on / off inputs (three cards) | 5045307392, 5295308812 | MTU document |
| BOB 1 | Slots 5 and 6: relay outputs (two cards) | 5045307292, 5295300613, 5295308612, 5295309512 | MTU document |
| BOB 2 | Slot 7: transistor outputs | 5045300597, 5295308712, X00E50209549 | MTU document |
| CRB 1 | Board with plug X4; CAN repeater | 5275307712, 5275308812, 5275302713, 5275302613, X00E50211223 | MTU document |
| PSB 4 | Power board, plugs X6 and X7 | 5275307912, X00E50200228, X00E50209031 | MTU document |
| SIB 2 | Service interface | 5275308112 | MTU document |
| LRB 2 | Routing board | 5275309112, 5275303713, X00E50203435 | Repair-shop data sheet |

Panel part numbers: 5185300293, X00010353

### LOP 8 (BlueLine and BlueVision)

With DIS 13 display on the door. [Source](https://www.scribd.com/document/240948257/mtu)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| LMB 3 | Motherboard | 5275309012, 5275300813, X00E50209588 | MTU document |
| MPU 29 | Processor | 5295308312, 5295308312/S0001, 5295308312/S0002, 5295309612, 5295309612/S0001, 5295309612/S0002, X00019872, X00019872/S0001, X00E50206565, X00E50206565/S0002, X00E50206571/S0001, X00E50209963, X00E50209963/S0001, X00E50209986, X00E50206571, X00E50209986/S0001, X00E50214731, X00E50214731/S0001, X00E50214728/S0001 | MTU document |
| MEM 5 | Data module on MPU 29 | 5005316874, 5295307212 | MTU document |
| AIB 1 | Slot 1: analog inputs | 5045307592, 5295309312, X00E50209721 | MTU document |
| BIB 1 | Slots 2, 3 and 4: on / off inputs (three cards) | 5045307392, 5295308812 | MTU document |
| BOB 1 | Slots 5 and 6: relay outputs (two cards) | 5045307292, 5295300613, 5295308612, 5295309512 | MTU document |
| BOB 2 | Slot 7: transistor outputs | 5045300597, 5295308712, X00E50209549 | MTU document |
| CRB 1 | Board with plug X4; CAN repeater | 5275307712, 5275308812, 5275302713, 5275302613, X00E50211223 | MTU document |
| PSB 4 | Power board, plugs X6 and X7 | 5275307912, X00E50200228, X00E50209031 | MTU document |
| DIB 2 | LOP board |  | Repair-shop data sheet |
| LRB 2 | Routing board | 5275309112, 5275303713, X00E50203435 | Repair-shop data sheet |
| IDB 8 | Display motherboard in the 4th-generation DIS 13 (Group 3 panels) | X00E50215854 | Repair-shop data sheet |

Panel part numbers: X00010351/S0002, X00010351/S0010, B00E50206505/S0010, B00E50206505/S0126, 5185300493, 5185300493/71, 5185301293, 5185301293/71, 5185301593, B00E50206648, B00E50207363, B00E50207391, X00010351, X00E50204217, X00E50219599, X00E50219606

### LOP 10 (GenoLine)

MTU document covers only its data protocols; no card list. [Source](https://www.scribd.com/document/661734833)

Panel part numbers: B00E50200189/S0001, B00E50201685, B00E50203151, B00E50206574, B00E50206583/S0001, B00E50207388/S0001, B00E50207438, B00E50200747, B00E50200773, B00E50200777, B00E50200778, B00E50200783, B00E50200785, B00E50200790, B00E50200791, B00E50200792, B00E50200793, B00E50202270, B00E50204352, B00E50204355, B00E50206651, B00E50207326, B00E50207327, B00E50207328, B00E50207328/76, B00E50207329, B00E50207333, B00E50207334, B00E50207343, B00E50207345, B00E50208093, B00E50208094

### LOP 11 (BlueLine generation)

A LOP 8-04 becomes a LOP 11 with LRB 3-01 and two cables. The rest of the card set very likely stays as in LOP 8, but the guide does not list it. [Source](https://www.scribd.com/document/596398343/LOP-8-to-LOP-11-MODIFICACION)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| LRB 3 | Routing board, version 3-01 | X00E50206479 | MTU document |
| AIB 1 | Bearing temperature input | 5045307592, 5295309312, X00E50209721 | MTU document |
| CRB 1 | CAN repeater | 5275307712, 5275308812, 5275302713, 5275302613, X00E50211223 | Repair-shop data sheet |

Panel part numbers: B00E50200552/S0001, B00E50200552/S0018, B00E50206649/S0001, B00E50207364/S0002, B00E50207420/S0001, B00E50207449

### LOP 13 (BlueVision New Generation Basic)

Not a rack of plug-in cards. Made of one SPU plus an operating unit (PAN 9). All 402 plug pins are known; boards inside are not named. [Source](https://www.scribd.com/document/877998769/07-E532404-02E-BVNG-LOP)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| SPU 1 | Systembus Processing Unit: one MCS module and one RCS module | X00E50211191, B00E50208508/S0001, B00E50204020, B00E50208399, X00E50208400, X00E50208827, X00E50209139, X00E50217766/S0001 | MTU document |

Panel part numbers: B00E50205354, B00E50207031, B00E50208421, X00E50212041, X00E50219232, X00E50219699

### LOP 14 (BlueVision New Generation Advanced)

Not a rack of plug-in cards. Made of one SPU plus an operating station with display; Ethernet ring Systembus. All 402 plug pins are known; boards inside are not named. [Source](https://www.scribd.com/document/877998769/07-E532404-02E-BVNG-LOP)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| SPU 1 | Systembus Processing Unit: one MCS module and one RCS module | X00E50211191, B00E50208508/S0001, B00E50204020, B00E50208399, X00E50208400, X00E50208827, X00E50209139, X00E50217766/S0001 | MTU document |

Panel part numbers: B00E50206446/S0009, B00E50207221/S0009, B00E50207261/S0001, B00E50208400/S0001, B00E50208510/S0001, X00E50208927/S0001, X00E50216409/S0001, X00E50219673/S0001

### LOP 18 / 19 (NautIQ Drive)

18 = Essential, 19 = Advanced / Unlimited. No card information found. [Source](https://www.mtu-solutions.com/content/dam/mtu/download/applications/commercial-marine/16120032_MTU_SolutionGuide_Marine.pdf)

### LOP-ECS (ADEC-UNI (Series 396, 1163))

DIS 13 display panel. [Source](https://restoretronicshop.com/en/sistemas/lop-ecs-adec-uni-en/)

| Card | Job in the panel | Part numbers | How sure |
|---|---|---|---|
| COB 9 | Panel board | 5295305612 | Repair-shop data sheet |

Panel part numbers: 5275300184, 5275300184/89, B00E50206557, B00E50207301, B00E50207309/S0002, B00E50207317, X00E50201734/S0002, X00E50203799/S0002, X00E50220168

### LOP 183 (Series 183)

Only part numbers found, no card list. [Source](https://restoretronicshop.com/en/lop_en/)

Panel part numbers: 5005309560, 5005309760, X00E50200600

## All cards

| Card | Name | Type | What it does | Fitted in | Part numbers | How sure | Source |
|---|---|---|---|---|---|---|---|
| MPU 14 | Microprocessor Unit 14 | Processor | Listed as MTU processor board; function not found |  | 5045309512 | Not confirmed |  |
| MPU 15 | Microprocessor Unit 15 | Processor | Listed as MTU processor board; function not found |  | 5045309592, 5045309692 | Not confirmed |  |
| MPU 16 | Microprocessor Unit 16 | Processor | Listed as MTU processor board; function not found |  | 5045305891, 5045308314, X00E50200312, X00E50211372 | Not confirmed |  |
| MPU 20 | Microprocessor Unit 20 | Processor | Processor for MCU modules | MCU | 5045300692, 5295304812, X00021466, X00E50200584, X00E50203969 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/mcu_en/) |
| MPU 23 | Microprocessor board | Processor | Brain and power supply of the PIM. It reads and drives the I/O card(s), talks to the rest of the plant on CAN, and makes the +5 V that the I/O cards run on. Program and project sit in flash (FEPROM). It reads the PIM identity and configuration from the EEPROM on the COB motherboard. | Slot 1 of every PIM 1 and PIM 2. LOP 1 has two PIMs, so two of these. | 5045306297, 5045306992, 5045308797, 5045308797/S0002, 5045308797/S0013, 5045308797/S0014, 5295307812/S0001, 5295308212, 5295308212/S0001, 5295308212/S0004, X00E50200664/S0001, 5045300197, 5045300297, X00E50200664 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MPU 24 | Microprocessor Unit 24 | Processor | Processor for PPS (programmable process station) modules | PPS | 5045306197, 5295306112, X00019642, X00021931, X00E50200575, X00018284, X00E50200574, X00E50208129, X00E50211953/77 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/mpu_en/) |
| MPU 27 | Microprocessor Unit 27 | Processor | Processor in slot 1 of a PIM; also in the FCU of ADEC-UNI | PIM (BlueVision), FCU | 5295306812/S0004, 5295306812, 5295306812/S0003, X00E50214751/S0004 | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| MPU 28 | Microprocessor Unit 28 | Processor | Listed as MTU processor board; function not found |  | 5295300213, 5295300113, X00E50204462, 5295307412 | Not confirmed |  |
| MPU 29 | Main Processor Unit 29 | Processor | Main processor with display and four keys. Runs program and project, talks on CAN. Data module MEM 5 plugs on it. "SE 14" = CAN bus 3 error | LOP 5, LOP 6, LOP 8, PIM 4 (MCS and RCS), GCU | 5295308312, 5295308312/S0001, 5295308312/S0002, 5295309612, 5295309612/S0001, 5295309612/S0002, X00019872, X00019872/S0001, X00E50206565, X00E50206565/S0002, X00E50206571/S0001, X00E50209963, X00E50209963/S0001, X00E50209986, X00E50206571, X00E50209986/S0001, X00E50214731, X00E50214731/S0001, X00E50214728/S0001 | MTU document | [link](https://www.scribd.com/document/240948257/mtu) |
| MPU 30 | Microprocessor Unit 30 | Processor | Processor of the PPS 4 station | PPS 4 inside ECI (ADEC-UNI) | X00E50210833, X00017222, X00E50206574 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/mpu30-en/) |
| MPU 31 | Microprocessor Unit 31 | Processor | Listed as MTU processor board; function not found |  | 5295300013 | Not confirmed |  |
| MPU 32 | Microprocessor Unit 32 | Processor | Listed as MTU processor board; function not found |  | X00E50200235, X00E50206603 | Not confirmed |  |
| MPU 33 | Microprocessor Unit 33 | Processor | Listed as MTU processor board; function not found |  | X00E50201803, X00E50204860 | Not confirmed |  |
| MPU 37 | Microprocessor Unit 37 | Processor | Listed as MTU processor board; function not found |  | X00E50208665 | Not confirmed |  |
| MEM 3 | Memory module 3 | Memory | Listed as MTU memory module; host card not found |  | 5045304292 | Not confirmed |  |
| MEM 5 | Memory module 5 | Memory | Data module that plugs on MPU 29 and MPU 24-01. "Invalid data record" alarm points here | LOP 5, LOP 6, LOP 8, PIM 4, GCU 2 (on the MPU 29) | 5005316874, 5295307212 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/mem5-en/) |
| MEM 6 | Memory module 6 (A, C, D) | Memory | Listed as MTU memory module; host card not found |  | 5255380580, 5255380680, 5275385880 | Not confirmed |  |
| MEM 7 | Memory module 7 | Memory | Listed as MTU memory module; host card not found |  | 5005317674 | Not confirmed |  |
| MEM 8 | Memory module 8 | Memory | Listed as MTU memory module; host card not found |  | X00021061 | Not confirmed |  |
| MEM 11 | Memory module 11 | Memory | Listed as MTU memory module; host card not found |  | X00E50208847 | Not confirmed |  |
| MEM 16 | Memory module 16 | Memory | Memory of third-generation displays (CPU11273) | DIS 10, DIS 12, DIS 13 (3rd generation) | X00E50213809 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/mem16-en/) |
| AIB 1 | Analog Input Board, 4 channels | Input | Reads four sensors: resistance (Pt100 / Pt1000 temperature), voltage or current. The type is set per channel in software. It calibrates itself. | LOP 6 / LOP 8 slot 1, GCU slot 4, LOP 1 (type not stated), PIM 1 / PIM 2. | 5045307592, 5295309312, X00E50209721 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 2 | Analog Input / Output Board, 2 in + 2 out | Input | Two inputs and two isolated outputs, each 0–10 V or 4–20 mA. The inputs are isolated from the electronics, but they share one ground. In the GCU 3 it sends the trolling signal to the gearbox. | GCU 3 slot 2 (trolling set-point), PIM 1 / PIM 2. | 5045301797, 5295303912, X00018237 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 3 | Analog Input Board, 8 current channels | Input | Reads eight 4–20 mA transmitters and feeds each one with +24 V. | PIM 1 / PIM 2. | 5045301297, 5295303812, X00E50209756, 5295303812/78 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 4 | Analog Input Board, 4 isolated current channels | Input | Reads four 4–20 mA signals, each isolated from the others. It can use an external supply or its own +24 V outputs. | PIM 1 / PIM 2, where sensor grounds must stay apart. | 5295304912 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 1 | Binary Input Board, 8 channels, external supply | Input | Reads eight on/off signals. The 24 V comes from outside, so each channel has a + and a – terminal. Checks the wire for a break. | LOP 6 / LOP 8 slots 2, 3 and 4 (three cards), GCU slot 1, LOP 1 (type not stated), PIM 1 / PIM 2. | 5045307392, 5295308812 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 2 | Binary Input Board, 8 channels, supply from the module | Input | Like BIB 1, but gives out the +24 V itself. The contact is simply wired between the two terminals. | MCS PIM 4 slot 2 (push buttons), GCU slot 3, PIM 1 / PIM 2. | 5045300897 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 1 | Binary Output Board, 4 relays | Output | Four relays with changeover contacts; K4 has two. K1, K2, K3 and K4.1 are checked for contact position and wire break. K4.2 is not checked. Version -02/A has no wire-break check. | LOP 6 / LOP 8 slots 5 and 6 (two cards), GCU slot 5, LOP 1 (type not stated), PIM 1 / PIM 2. | 5045307292, 5295300613, 5295308612, 5295309512 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 2 | Binary Output Board, 14 transistors, switches + | Output | Fourteen transistor outputs that switch the external + supply to lamps, relays or valves. Each output is protected against short circuit. | LOP 6 / LOP 8 slot 7, MCS PIM 4 slots 1 and 3 (lamps), PIM 1 / PIM 2. | 5045300597, 5295308712, X00E50209549 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 3 | Binary Output Board, 14 transistors, switches ground | Output | Fourteen transistor outputs that switch the load to ground. The load sits between +UEXT and the terminal. | PIM 1 / PIM 2. Same terminals as BOB 2, opposite polarity: do not swap them. | 5045303997 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| ROB 1 | Relay Output Board 1 | Output | Relay outputs for the gearbox solenoids. 7 green LEDs | GCU slot 6 | 5265309912, X00026303 | MTU document | [link](https://www.scribd.com/document/240948257/mtu) |
| MFB 1 | Multi Function Board: speed | Input / output | Two speed channels plus two relays. Each channel takes an inductive pickup or tacho (analog) or an electronic sensor (binary). | PIM 1 / PIM 2; SAM (slots 1 and 2, from a search result only). | 5045307692, 5295300413 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MFB 2 | Multi Function Board: control stand | Input / output | Connects one command unit (lever). Reads two lever potentiometers and three buttons, drives five lamps or buzzers. The RCS PIM 4 uses two buttons (COMMAND, SYN./TROL.) and the buzzer, COMMAND, ALARM, SYNCHRO and TROLLING lamps. | RCS PIM 4 slots 1 to 4: one card per control stand. Needs MPU 29. | 5295309112, X00020112, X00E50207455 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SAB 1 | Sensor / Actuator Board | Input / output | Small mixed card: one CAN bus, three relays, one transistor output and one on/off input. | LOP 1 (SAB, type not stated), PIM 1 / PIM 2. | 5295304712, 5295308912, X00018258, X00E50218390 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SAB 2 | Sensor Actuator Bus board 2 | Input / output | Handles speed setting from the propulsion lever. Has display and three keys | SmartLine CCU | X00E50202404, X00E50202404/S0004, X00013310/S0003 | MTU document | [link](https://www.scribd.com/document/684781894) |
| INB 2 | Instrument Board, 4 gauges + dimmer, supply from module | Output | Like INB 1, but all four outputs can swing plus and minus, and the lamp supply comes from the PIM. Terminals n15 / n16 are free. | PIM 1 / PIM 2, gauge panels. | 5045305497, 5275303513, 5045305397 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 3 | Instrument Board, 7 current outputs + speed | Output | Drives seven 4–20 mA gauges and one speed gauge by frequency (VDO Ocean Line). In the MCS PIM 4: speed, lube oil pressure, coolant temperature, gear oil pressure, gear oil temperature. | MCS PIM 4 slot 4, with MPU 29. Does not work with MPU 23. | 5295309012 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 3 | Serial Communication Board, 2 channels | Communication | Two isolated serial channels. Each can be RS422 or RS232, one at a time. A plug on the card gives RS232 for channel 1; using it switches off terminals n11, n13 and n15. | PIM 1 / PIM 2, and later PIMs with MPU 27. | 5045308992 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 4 | Serial Communication Board, RS232 (piggy-back) | Communication | Gives MPU 23 an isolated RS232 port. | Plugs on MPU 23, not in an I/O slot. | 5045305697 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| CCB 1 | CAN Communication Board (piggy-back) | Communication | Gives MPU 23 a second, isolated CAN bus (CAN2). | Plugs on MPU 23, not in an I/O slot. | 5045307892 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| CCB 2 | CAN communication board, 3 buses | Communication | Gateway with its own processor (MPC565). Passes engine data to other systems as SAE J1939 or CANopen. | PIM 3, PIM 5 and PIM 7 with MPU 27, or slot 3 of a SAM. Not for MPU 23. | X00013434, X00038985, X00E50210234, X00E50211988, X00E50217143 | MTU document | [link](https://www.scribd.com/document/483515161/CCB-2-E-pdf) |
| CRB 1 | CAN Repeater Board 1 | Communication | Regenerates CAN between LOP and engine network. Failure shows "ECS no connection" | LOP 5, LOP 6, LOP 8, LOP 11 | 5275307712, 5275308812, 5275302713, 5275302613, X00E50211223 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/crb1-en/) |
| CRB 2 | CAN Repeater Board 2 | Communication | CAN repeater (from card name) |  | X00E50211192/76, 5275300313, 5275302813 | Not confirmed |  |
| CIB 1 | Connection Interface Board 1 | Connection | Connection interface (from card name) |  | 5045305892, 5045305992/76 | Not confirmed |  |
| CIB 3 | Connection Interface Board 3 | Connection | Connection / interface board of LOP 1, carries PAL logic. Shop reports it obsolete at MTU | LOP 1 | 5045307497, X00E50202703 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/2767-2-2/) |
| CIB 4 | Connection Interface Board 4 | Connection | Motherboard of CCU 2-05 with plugs X1 to X35; carries SAM, I/O cassettes and CCB 2 | CCU 2-05 (Genoline) | X00020099, X00E50200177, X00E50205995, X00009800, X00E50209046, X00E50210639 | MTU document | [link](https://www.scribd.com/document/661735621) |
| IIB 1 | Instrument and binary input board | Connection | Drives four gauges with 0–10 V and reads four on/off signals. | PIM 1 / PIM 2, small gauge panels. | 5045309892 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SIB 1 | Service Interface Board 1 | Service interface | Service interface (from card name) |  | 5045301492, X00E50200315 | Not confirmed |  |
| SIB 2 | Service Interface Board 2 | Service interface | Start / stop and service panel of the LOP without display | LOP 5, LOP 6 | 5275308112 | MTU document | [link](https://www.scribd.com/document/240948257/mtu) |
| LMB 1 | Local Monitoring Board 1 | LOP board | Motherboard | LOP 5 | 5275307812 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/lmb1-en/) |
| LMB 2 | Local Monitoring Board 2 | LOP board | Motherboard of PIM 4. Address switches S1 / S2, jumpers JP1 to JP6, fuses F16 to F19 | PIM 4 (MCS and RCS) | 5265301213, 5265301613, X00009087 | MTU document | [link](https://www.scribd.com/document/240948257/mtu) |
| LMB 3 | Local Monitoring Board 3 | LOP board | Motherboard: fuses, supply LEDs, I/O slots 1 to 8, plugs | LOP 6, LOP 8 | 5275309012, 5275300813, X00E50209588 | MTU document | [link](https://www.scribd.com/document/240948257/mtu) |
| LMB 4 | Local Monitoring Board 4 | LOP board | Motherboard of the MEU. Fuses F2 (SAM) and F3 (EMU), jumpers JP1 to JP17 | MEU | 5275303413 | MTU document | [link](https://www.scribd.com/document/945226124/E532191-01E) |
| LRB 1 | LRB 1 | LOP board | LOP board; meaning of "LRB" not found | LOP 5 | 5275308012 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/lrb1-en/) |
| LRB 2 | LRB 2 | LOP board | LOP board; meaning of "LRB" not found | LOP 6, LOP 8 | 5275309112, 5275303713, X00E50203435 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/lop8-grupo-3-en/) |
| LRB 3 | LRB 3 | LOP board | Routing board: only connects plug pins to other plugs and cards | LOP 11 (LRB 3-01) | X00E50206479 | MTU document | [link](https://www.scribd.com/document/596398343/LOP-8-to-LOP-11-MODIFICACION) |
| DIB 1 | DIB 1 | LOP board | LOP board; meaning of "DIB" not found | LOP 5 | 5275308212 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/dib1-en/) |
| DIB 2 | DIB 2 | LOP board | LOP board; panel not responding or no communication when faulty. No part number found | LOP 8 | None found | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/dib2-en/) |
| PSB 4 | Power Supply Board 4 | Power supply | Power board on the side of the LOP. Plugs X6 / X7, fuses F1 and F2 (15 A). MTU does not replace it on its own | LOP 5, LOP 6, LOP 8 | 5275307912, X00E50200228, X00E50209031 | MTU document | [link](https://www.scribd.com/document/240948257/mtu) |
| ECB 1 | Engine Control Board 1 | Engine control | Engine control board (from card name) |  | 5045306597 | Not confirmed |  |
| ECB 2 | Engine Control Board 2 | Engine control | Engine control board (from card name) |  | 5045307797, X00E50206706 | Not confirmed |  |
| ECB 3 | Engine Control Board 3 | Engine control | Engine control board (from card name) |  | 5275305012, 5275305712, 5275306312, X00E50206678, X00E50208672, X00E50211930 | Not confirmed |  |
| ECB 7 | Engine Control Board 7 | Engine control | Engine control board (from card name) |  | X00E50212827 | Not confirmed |  |
| ECB 9 | Engine Control Board 9 | Engine control | Engine control board for Series 183 | LOP 5 (ECS-183) | 5275304660, 5275304660/E0001, 5275304660/E0003, 5275307312, X00E50206625, X00E50209336 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/ecb9-en/) |
| ECB 17 | Engine Control Board 17 | Engine control | Board of the ECS MAIN unit | ADEC-UNI ECS MAIN | X00E50201442, X00E50211241 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/ecb17-en/) |
| FCB 1 | Fault Code Board | Fault display | Shows fault codes on a four-digit display and gives alarm outputs. First digit = age: 1 current, 2 last hour, 3 last 1–4 h, 4 last 4–12 h. The other three digits are the code. | PIM 1 / PIM 2 with an MPU 23 that has a serial or CAN link. | 5045305897, 5295300513 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| FCB 3 | FCB 3 | Engine control | Listed MTU board; function not found |  | X00E50207587, 5105384275 | Not confirmed |  |
| COB 1 | COB 1 | Backplane | Motherboard of PIM 1. Fuses F1 to F3 reset themselves. EEPROM holds address and card set-up | PIM 1 | X00E50202822 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| COB 2 | COB 2 | Backplane | Backplane of MCU modules | MCU | 5045307297, 5045305592 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/mcu_en/) |
| COB 3 | COB 3 | Backplane | Motherboard of PIM 2. Fuses F1 to F5 reset themselves. EEPROM holds address and card set-up | PIM 2 | X00E50202224 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| COB 5 | COB 5 | Backplane | Backplane / connection board (from card name) |  | 5295301313 | Not confirmed |  |
| COB 6 | COB 6 | Backplane | Backplane / connection board (from card name) |  | 5045307697 | Not confirmed |  |
| COB 9 | COB 9 | Backplane | Board of the LOP-ECS panel | LOP-ECS (ADEC-UNI) | 5295305612 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/cob9-en/) |
| COB 10 | COB 10 | Backplane | Backplane / connection board (from card name) |  | 2565309612, 5265309612, 5265330940, X00E50210502 | Not confirmed |  |
| COB 14 | COB 14 | Backplane | Backplane / connection board (from card name) |  | 5295308112, 5355381101 | Not confirmed |  |
| COB 15 | COB 15 | Backplane | Backplane / connection board (from card name) |  | 5265301113, X00020149 | Not confirmed |  |
| COB 16 | COB 16 | Backplane | Backplane / connection board (from card name) |  | 5295300813 | Not confirmed |  |
| COB 18 | COB 18 | Backplane | Backplane / connection board (from card name) |  | 5285302912 | Not confirmed |  |
| COB 20 | COB 20 | Backplane | Backplane / connection board (from card name) |  | 5285303312, X00E50201311 | Not confirmed |  |
| COB 23 | COB 23 | Backplane | Backplane / connection board (from card name) |  | X00E50209468 | Not confirmed |  |
| IDB 1 | IDB 1 | Display board | Display motherboard (1st generation) | DIS 10, DIS 12 | 5275302113 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/idb1-en/) |
| IDB 2 | IDB 2 | Display board | Display motherboard (1st generation) | DIS 13 | 5275302212, 5275302213 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/idb2-en/) |
| IDB 3 | IDB 3 | Display board | Display motherboard (2nd generation) | DIS 10, DIS 12 | X00E50201981, X00E50209563 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/idb3-en/) |
| IDB 4 | IDB 4 | Display board | Display motherboard (2nd generation) | DIS 13 | X00E50201986, X00E50209174, X00E50209543, X00E50209553 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/idb4-en/) |
| IDB 5 | IDB 5 | Display board | Display motherboard (3rd generation) | DIS 10, DIS 12 | X00E50210172, X00E50215837 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/idb5-en/) |
| IDB 6 | IDB 6 | Display board | Display motherboard (3rd generation) | DIS 13 | X00E50210187, X00E50210801, X00E50215844 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/idb6-en/) |
| IDB 8 | IDB 8 | Display board | Display motherboard (4th generation) | DIS 13 (as in LOP 8 Group 3) | X00E50215854 | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/idb8-en/) |
| BAB 1 | BAB 1 | Other / older | Listed as an MTU board; function not found |  | X00E50211187/S0001, X00E50211783, X00E50211783/S0001 | Not confirmed |  |
| CEB 1 | CEB 1 | Other / older | Listed as an MTU board; function not found |  | 5295307512 | Not confirmed |  |
| CEB 2 | CEB 2 | Other / older | Listed as an MTU board; function not found |  | 5295301713 | Not confirmed |  |
| CEB 3 | CEB 3 | Other / older | Listed as an MTU board; function not found |  | X00026903 | Not confirmed |  |
| DBB 4 | DBB 4 | Other / older | Listed as an MTU board; function not found |  | X00E50203730, X00E50206416, X00E50207811 | Not confirmed |  |
| DBB 5 | DBB 5 | Other / older | Listed as an MTU board; function not found |  | X00E50203734 | Not confirmed |  |
| DBB 6 | DBB 6 | Other / older | Listed as an MTU board; function not found |  | X00E50203781, X00E50207925, X00E50210758 | Not confirmed |  |
| FDB 2 | FDB 2 | Other / older | Listed as an MTU board; function not found |  | 5045308997, 5295304112 | Not confirmed |  |
| GCB 1 | GCB 1 | Other / older | Listed as an MTU board; function not found |  | 5265301313, X00021215 | Not confirmed |  |
| IFB 5 | IFB 5 | Other / older | Listed as an MTU board; function not found |  | 5275300213 | Not confirmed |  |
| IFB 7 | IFB 7 | Other / older | Listed as an MTU board; function not found |  | X00009352 | Not confirmed |  |
| IFB 8 | IFB 8 | Other / older | Listed as an MTU board; function not found |  | X00009314 | Not confirmed |  |
| LIB 1 | LIB 1 | Other / older | Listed as an MTU board; function not found |  | 5045316093 | Not confirmed |  |
| MIB 1 | MIB 1 | Other / older | Trolling board: PWM output, 2-speed, own +15 V | GCU 3 | 5265300713, 5265302013 | MTU document | [link](https://www.scribd.com/document/240948257/mtu) |
| PAB 1 | PAB 1 | Other / older | Listed as an MTU board; function not found |  | 5045306797 | Not confirmed |  |
| PAB 2 | Programming Adapter Board | Service tool | Sets the node address and CAN speed of a PIM. It has five controls, left to right: address tens, address ones, “Start programming” key, CAN 1 speed, CAN 2 speed. | Service tool only: part of programming cassette SST 2-01 (MPU 23 + PAB 2). It is not fitted in a running panel. | 5045306897 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| EGB 1 | Exhaust gas temperature board, 8 thermocouples | Analog input | Reads eight NiCr-Ni thermocouples (0 to 40 mV). The cold-end correction uses the temperature sensor on the COB board. | PIM 1 / PIM 2, exhaust temperature. | 5045307492 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 1 | Instrument Board, 4 gauges + dimmer | Instrument output | Drives four gauges by voltage or current and dims their lights. Outputs 1 and 2 are positive only; 3 and 4 swing plus and minus. The lamp supply is external. | PIM 1 / PIM 2, gauge panels. | 5045303297 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MOB 1 | Motor Output Board | Output | Four power output stages (A to D) with their own processor. Runs a stepper motor, a DC motor (full or half bridge), or solenoid valves. | PIM 1 / PIM 2, valves and motors. | 5295305912 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 2 | Serial Communication Board, RS422 (piggy-back) | Communication | Gives MPU 23 an isolated RS422 port. | Plugs on MPU 23, not in an I/O slot. | 5045307792 | MTU document | [link](https://www.scribd.com/document/472566266/E531439-04E) |

## Modules

| Item | Name | Notes | Part numbers |
|---|---|---|---|
| PIM 1 | Peripheral Interface Module 1 | Carries MPU 23 plus I/O cards | 5285302283, 5285300083, 5285300383, 5285301270, 5285301969, 5285304469, 5285309469, X00004480 |
| PIM 2 | Peripheral Interface Module 2 | Carries MPU 23 plus I/O cards | 5285301983, 5045304897, 5285300183, 5285301869, 5285303969, 5285304069, 5285304369, 5285309569, 5295308512 |
| PIM 3 | Peripheral Interface Module 3 | Cards not found | 5285300683, X00027834 |
| PIM 4 | Peripheral Interface Module 4 | LMB 2 motherboard + MPU 29 (with MEM 5). MCS: BOB 2, BIB 2, BOB 2, INB 3. RCS: up to four MFB 2. Shop pages disagree on which numbers are MCS and which are RCS: data sheets give 5285… to MCS and 5265… to RCS | 5285300143, X00036278, 5265300243, 5265300543, 5285300243, X00036274, X00036276 |
| PPS 1 | Programmable Process Station 1 | PPS modules use MPU 24 | 5285300108, 5285300308, 5285300560, X00E50209935, X00E50219527 |
| PPS 2 | Programmable Process Station 2 | PPS modules use MPU 24 | 5285305008, 5285300860, 5285302808 |
| PPS 4 | Programmable Process Station 4 | MPU 30 | 5295302708, 5295303608, 5295303608/S0001, 5295306412 |
| PPS 6 | Programmable Process Station 6 | Cards not found | B00E50208430 |
| LOS 1 | Local Operating Station 1 | DIS 6 or DIS 13 display | 5185301093, 5185301693, 5185300693 |
| LOS 4 | Local Operating Station 4 | Use with LOP 13 / 14 not confirmed | B00E50207262, X00E50209143, B00E50206466, B00E50207263, B00E50207517, B00E50206449, B00E50206868, B00E50207260, B00E50207316, B00E50207361, B00E50207516, B00E50208956 |
| SPU 1 | Systembus Processing Unit 1 | Core of LOP 13 and LOP 14 | X00E50211191, B00E50208508/S0001, B00E50204020, B00E50208399, X00E50208400, X00E50208827, X00E50209139, X00E50217766/S0001 |
| SCU 1 | SCU 1 | On BlueVision NG control stands; redundant supply, 2 microcontrollers, 2 CAN each | X00E50210309, X00E50213318, B00E50202855, X00E50210565 |

## Replace and program

Full steps are in the master PDF, part 4.

| Card | Step | What to do | Source |
|---|---|---|---|
| MPU 23 | Prepare | Check if your part has the boot loader (IPL, number ends in /S0013). Without it you need SST 1-01. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MPU 23 | Replace | Slot 1. Move the small CCB 1, SCB 2 or SCB 4 board to the new card if fitted. Steps. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MPU 23 | Program | With IPL: a PPS loads it by itself, or load it from a BDM. All methods. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 1 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 2 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 2 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 2 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 3 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 3 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 3 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 4 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 4 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| AIB 4 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 1 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 2 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 2 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BIB 2 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 1 | Prepare | Same type and version. Note the slot. Have 3.15 A plug-in fuses ready: this card has 5. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 2 | Prepare | Same type and version. Note the slot. Have 3.15 A plug-in fuses ready: this card has 1. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 2 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 2 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 3 | Prepare | Same type and version. Note the slot. Have 3.15 A plug-in fuses ready: this card has 1. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 3 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| BOB 3 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| CCB 1 | Prepare | Check that the new MPU 23 is meant for this interface. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| CCB 1 | Replace | Take out the MPU 23 and move or change the small board on it. Steps. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| CCB 1 | Program | Nothing on this card. The speed is set for the PIM. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| CCB 2 | Prepare | Note the slot. In a CCU 2 it is the middle slot of the SAM. | [link](https://www.scribd.com/document/483515161/CCB-2-E-pdf) |
| CCB 2 | Replace | Pull the cassette from the SAM and fit the new one in the same slot. | [link](https://www.scribd.com/document/483515161/CCB-2-E-pdf) |
| CCB 2 | Program | It loads by itself from the MPU 27 or SAM: RUN blinks every 1 s, INFO every 1 s (waiting), 0.5 s (basic software) or 0.3 s (plant data). All LEDs go dark for about 8 s, then RUN stays on. In a SAM, choose none, SAE J1939 or CANopen in the menu or with DiaSys. SAM · DiaSys. | [link](https://www.scribd.com/document/483515161/CCB-2-E-pdf) |
| EGB 1 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| EGB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| EGB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| FCB 1 | Prepare | Same type and version. Note the slot. Have 3.15 A plug-in fuses ready: this card has 2. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| FCB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| FCB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| IIB 1 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| IIB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| IIB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 1 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 2 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 2 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 2 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 3 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 3 | Replace | Steps. Fits the LMB rack (LOP / PIM 4). | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| INB 3 | Program | No loading step for this card in the MTU manuals. Its set-up comes with the plant data of the MPU 29. MPU 29. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MFB 1 | Prepare | Same type and version. Note the slot. Have 3.15 A plug-in fuses ready: this card has 2. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MFB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MFB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MFB 2 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MFB 2 | Replace | Steps. Fits the LMB rack (LOP / PIM 4). | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MFB 2 | Program | No loading step for this card in the MTU manuals. Its set-up comes with the plant data of the MPU 29. MPU 29. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MOB 1 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MOB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MOB 1 | Program | The card has its own program memory (EPROM). No loading method was found; order it programmed. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| PAB 2 | Use | Set address and speeds, press “Start programming”. Steps. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| PAB 2 | Program | Nothing on this card. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SAB 1 | Prepare | Same type and version. Note the slot. Have 3.15 A plug-in fuses ready: this card has 4. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SAB 1 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SAB 1 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 2 | Prepare | Check that the new MPU 23 is meant for this interface. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 2 | Replace | Take out the MPU 23 and move or change the small board on it. Steps. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 2 | Program | Nothing on this card. The speed is set for the PIM. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 3 | Prepare | Same type and version. Note the slot. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 3 | Replace | Steps. Works for slot 2, 3 or 4 of a PIM. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 3 | Program | No loading step for this card in the MTU manuals. Its set-up is in the MPU 23 and the COB memory. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 4 | Prepare | Check that the new MPU 23 is meant for this interface. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 4 | Replace | Take out the MPU 23 and move or change the small board on it. Steps. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| SCB 4 | Program | Nothing on this card. The speed is set for the PIM. PIM set-up. | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| MPU 29 | Program | Move the MEM 5, set node 05 in the menu, set all menu values, wait for “Download completed”. | [link](https://www.scribd.com/document/240948257/mtu) |
| MEM 5 / MEM 8 | Program | MPU 30 burner station with MTU software and data files. | [link](https://www.scribd.com/document/708956522/MPU-30-Burner-V1-11) |
| MEM 5 | Program (2) | BDM or DIS 10 to 13 with DiaSys over CAN. Cable 535 530 75 34, files in the fourth folder level, then back to 125 kBd. | [link](https://www.scribd.com/document/429946947/manual-MTU) |
| PIM 4 / GCU | Program | Set the two rotary switches like the old unit. Data loads by itself. | [link](https://www.scribd.com/document/240948257/mtu) |
| SPU 1 | Program | SD card for that LOP, hex address, slide switches, jumper plug. Loads at power on. | [link](https://www.scribd.com/document/877998769/07-E532404-02E-BVNG-LOP) |
| SAM | Program | CF card from MTU, SAM menu, DiaSys. | [link](https://www.scribd.com/document/661735621/E532237-01E) |

## Technical data

| Item | Topic | Data | How sure | Source |
|---|---|---|---|---|
| PIM | Construction | Module cassette + basic module (COB 1-0X backplane). Slot 1 is reserved for the MPU; any PIM card can go in the other slots | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| PIM | Terminal numbers | "nXX": n = slot, XX = terminal. Example: 209 = slot 2, terminal 9 | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| PIM | 601 / 602 | 601 = slave, 602 = master (computer coupling 512, protocol 3964(R)) | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| PIM | Fuse and termination | 10 A fuse for PIMs; 121 ohm terminator for CAN 1 and CAN 2 at the last PIM | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| PIM | CAN wires (MDEC) | CAN 1 = 48, 49, 50; CAN 2 = 51, 52, 53 | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| SCB 3 | Channels | 2 channels, optocoupler isolated, each RS422 or RS232 (one active per channel) | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| SCB 3 | Baud rate | 9600 with MPU 23; 4800, 9600 or 19200 with MPU 27 | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| SCB 3 | LEDs | Red = board reset, green = ready, yellow = Rx / Tx on IF1 and IF2 | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| SCB 3 | Supply, size, weight | +5 V ±5 % from MPU, <100 mA, <425 mW; 59 × 63 × 15 mm; 0.036 kg | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| SCB 3 | RS422 terminals (channel 1 / 2) | O1 n01/n02, O2 n03/n04, GND n05/n06, I1 n07/n08, I2 n09/n10 | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| SCB 3 | RS232 terminals (channel 1 / 2) | TX n11/n12, GND n13/n14, RX n15/n16. Using the front connector disables the channel 1 terminals | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| CCB 2 | Interfaces | 2 isolated CAN (ISO 11898) + CAN Hi (ISO 11992, not isolated), CANopen + J1939, 120 ohm termination at each bus end | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/ccb2-en/) |
| CCB 2 | Supply | <600 mA at 5 V, 60 mA at 24 V | Repair-shop data sheet | [link](https://restoretronicshop.com/en/sistemas/ccb2-en/) |
| SAM | Slots | Slots 1-3 accept additional MCS-5 PIM I/O cards | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| SAM | Slot rules | Only one multi-communication module (CCB 2), in slot 3; frequency cards (MFB 1) in slot 1 and/or 2 | Search extract only | [link](https://pdfcoffee.com/mtu-sam-manual-pdf-free.html) |
| SAM | Built-in I/O | 24 binary out, 3 PWM, 8 display out, 28 binary in, 10 analog in, 4 frequency in; 24 V -30/+30 %, <7 W | MTU document | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |

## Fault codes

| Message | Meaning / card to check | How sure |
|---|---|---|
| DL / RL … | DL = connection lost on main CAN bus; RL = lost on redundant bus. The code after it names the device | MTU document |
| DL/RL 211+A001-A001 | Display (DIS) | MTU document |
| DL/RL 211+A001-A010 | LCU of LOP 1: replace MPU 23 | MTU document |
| DL/RL 211+A001-A020 | LMU of LOP 1 | MTU document |
| DL/RL 211+A002-A030 / A040 | GCU 1 | MTU document |
| DL/RL 211+A003-ECU | ECU 4 | MTU document |
| DL/RL 211+A004-EMU | EMU 1 | MTU document |
| DL/RL 211+A300-A500 | RCS | MTU document |
| DL/RL 211+A300-A501 | PCU | MTU document |
| SE 14 | CAN bus 3 error on MPU 29 | Repair-shop data sheet |
| ECS no connection | LOP cannot reach engine control: check CRB 1 and CAN wiring | Repair-shop data sheet |
| Invalid data record | MEM 5 data module | Repair-shop data sheet |
| MPU 23: red LED on, or all LEDs off | MPU 23 fault | MTU document |

## Documents

| Document | Covers | Access | Link |
|---|---|---|---|
| E531439/07E, pages 161-165 | CCB 2 card | Read | [link](https://www.scribd.com/document/483515161/CCB-2-E-pdf) |
| E532191/01E (2012-12) | LOP 8 yard terminals X10 / X11, jumpers, MEU | Read | [link](https://www.scribd.com/document/945226124/E532191-01E) |
| LOP 8 to LOP 11 modification | LRB 3-01 routing and MTU numbers | Read | [link](https://www.scribd.com/document/596398343/LOP-8-to-LOP-11-MODIFICACION) |
| E532138/01E (2003-11) | MPU 29 menu | Read | [link](https://www.scribd.com/document/1048731020) |
| MPU 30 / MEM programming guide | MPU 30 jumper and Ethernet plug, MEM 5 / MEM 8 | Read | [link](https://www.scribd.com/document/708956522) |
| E532237/01E | CCU 2-05 with CIB 4 | Read | [link](https://www.scribd.com/document/661735621) |
| GenoLine LOP 10 data protocols | J1939 and CANopen data | Read | [link](https://www.scribd.com/document/661734833) |
| How do we make control systems? (MTU article) | Production in Friedrichshafen | Read | [link](https://www.mtu-solutions.com/na/en/stories/technology/research-development/how-do-we-make-control-systems.html) |
| MS150025/02E - 12/16V2000 | PIM, SCB 3 and SAM technical data | Read | [link](https://dl.icdst.org/pdfs/files1/fe5e96c09d02aeeabad9e9624ea1916f.pdf) |
| MW15407/14E - 8/12/16V2000 M70 | LOP alarms, DL/RL codes, LOP inspection and test (pp. 153-156) | Read | [link](https://www.maritimepropulsion.com/files/pdf/1001288) |
| MS15029/01E - Series 1600 marine | MTU abbreviations | Read | [link](https://www.mtu-solutions.com/content/dam/mtu/technical-information/operating-instructions/diesel/mtu-series-1600/marine/MS15029_01E.pdf/_jcr_content/renditions/original./MS15029_01E.pdf) |
| BlueVision New Generation white paper (2014) | LOP 13 / 14 concept: SPU, SCU, Systembus | Read | [link](https://www.mtu-solutions.com/content/dam/mtu/technical-article/2014/blue-vision-new-generation-%E2%80%93-monitoring-and-remote-control-for-mtu-ship-propulsion-systems/3100701_MTU_General_WhitePaper_BlueVisionNG_2014.pdf) |
| MTU Solution Guide Marine 1/26 | LOP 18 / 19 | Read | [link](https://www.mtu-solutions.com/content/dam/mtu/download/applications/commercial-marine/16120032_MTU_SolutionGuide_Marine.pdf) |
| MTU Solution Guide Marine 2/22 | LOP 13 / 14 | Read | [link](https://penskeanz.com/wp-content/uploads/2023/07/16120032_16120032_MTU_SolutionGuide_Marine_00.pdf) |
| E532404/02E BVNG LOP (59 pages) | LOP 13 and LOP 14: all SPU 1 pins, fuses, LEDs, switches | Read | [link](https://www.scribd.com/document/877998769/07-E532404-02E-BVNG-LOP) |
| Process Level Assembly Catalogue MCS-5, chapter 3 | MTU catalogue of MCS-5 assemblies | Public, not read | [link](https://www.scribd.com/document/411083535/Process-Level-Assembly-Catalogue-MCS-5-Cap03) |
| E531439/04E Field Automation Level Assembly Catalog | 25 PIM cards: function, terminals, LEDs, fuses, data | Read | [link](https://www.scribd.com/document/472566266/E531439-04E) |
| E532777/01E BlueLine (2009-03) | LOP 6 / LOP 8, PIM 4, GCU: slots, LEDs, fuses | Read | [link](https://www.scribd.com/document/240948257/mtu) |
| E532227/00E BlueLine | BlueLine system | Site blocks access | [link](https://pdfcoffee.com/manual-mtu-5-pdf-free.html) |
| E531932/00E | Contents not checked | Site blocks access | [link](https://pdfcoffee.com/e531932-00e-pdf-free.html) |
| E532304/00E SAM and ADEC (2010-09) | SAM settings, replacement, DiaSys | Read | [link](https://www.scribd.com/document/378366515/Mtu-Sam-Adec-e532304-00e) |
| E532792/01E (2014-09) | BlueVision NG installation and commissioning | Read in part | [link](https://www.scribd.com/document/877993816/Install-and-Commissioning-BlueVision-NGE532792-01E) |
| E532396/03E (2015-04) | LOP 13 / 14 replacement and settings | Read in part | [link](https://www.scribd.com/document/877993762/Shop-Manual-E532396-03E-OLD) |
| E532396/05E (2016-11) | LOP 13 / 14 replacement and settings, newer | Read in part | [link](https://www.scribd.com/document/877996661/03-E532396-05E-BVNG-Basic-FPP-Functional-Description) |
| E532256/00E (2008-01) | SAM and ADEC, DiaSys use | Read in part | [link](https://www.scribd.com/document/446444137/E532256-00E) |
| MTU training paper (2007-11) | Making a CF card for a SAM | Read in part | [link](https://www.scribd.com/document/319017186/SAM-Commisioning) |
| MTU DiaSys training (2010-06) | DiaSys: connecting and changing values | Read in part | [link](https://www.scribd.com/document/787768949/1-DiaSys-2-50) |
| DiaSys 2.70 notes | DiaSys 2.70 requirements | Read in part | [link](https://www.scribd.com/document/451242344/Diasys-note) |
| DiaSys 2.72 update (2019-04) | DiaSys 2.72 requirements | Read in part | [link](https://www.scribd.com/document/896644508/Update-DiaSys-2-72) |
| E531439/05E (2003-04) | MPU 23 loading and its LEDs | Read in part | [link](https://www.scribd.com/document/1077446719/Mpu23-Card) |
| MTU DiaSys manual E531920/04E (2008-08) | DiaSys, chapter 4: writing a MEM 5 with a BDM | Read in part | [link](https://www.scribd.com/document/429946947/manual-MTU) |
| E531827/00E (1999-04) | Field bus 1 protocol and plant data download | Read in part | [link](https://www.scribd.com/document/239354380/E531827-00E-CAN-Fieldbus) |
| E532142/01E (2003-11) | BlueLine cables and fuses, one sheet | Read in part | [link](https://www.scribd.com/document/1025235737/E532142-01E) |
| E532178/01E (2004-11) | BlueLine Comfort cables and fuses, one sheet | Read in part | [link](https://www.scribd.com/document/1025235771/E532178-01E-QR-BlueLine2000-Comfort-P7) |
| E532399/00E (2014-07) | LOP 13 cables, pins and drawing numbers | Read in part | [link](https://www.scribd.com/document/877998865/06-E532399-00E-QR-Installation-Basic) |
| MTU SAM manual | SAM slot assignment table | Site blocks access | [link](https://pdfcoffee.com/mtu-sam-manual-pdf-free.html) |
| E532819/00E Interface J1939 (2014-11) | BlueVision J1939 interface, LOP connections | Public, not read | [link](https://www.scribd.com/document/877997666/09-E532819-00E-Interface-J1939) |
| BVNG Settings and Configuration V1.01 (German) | BlueVision NG set-up | Public, not read | [link](https://www.scribd.com/document/878000289/02-BVNG-Settings-and-Configuration-V1-01-De) |
| MTU Abbreviation List | Card abbreviations | Read | [link](https://www.scribd.com/document/519684078/00a-MTU-Abreviation-List) |
| E532067/00E LOP 1-06 manual (2002) | LOP 1 | For sale | [link](https://servicepartmanuals.com/partmanual/mtu-local-operating-panel/) |
| MCS-5 / RCS-5 brochure | System overview | Site blocks access | [link](https://manualzz.com/doc/23699170/mtu-mcs-5--rcs-5-ship-automation-systems-manual) |
| ECS-5 BR4000 C22: ECU-4, EMU-1, FCB, SAM (2010, 178 pages) | FCB and SAM cards | Forum login needed | [link](https://www.autorepairmanuals.ws/arm/threads/mtu-engine-control-system-ecs-5-br4000c22-ecu-4-emu-1-fcb-sam-technical-documentation-2010.114110/) |
| Restoretronic data sheets and product pages | Cards per LOP and most part numbers | Read | [link](https://restoretronicshop.com/en/lop_en/) |
| NORIS BlueLine / MCS-5 refit | Third-party replacement for obsolete systems | Page only | [link](https://www.noris-group.com/products-and-systems/maritime-refit/refit-mtu-blueline-mcs-5) |
