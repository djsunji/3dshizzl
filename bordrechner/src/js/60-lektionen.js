// Lektionen: Text, Knöpfe, Prüfungstipp und eine Frage. «set» stellt Labor, Zustand und Ansicht ein (alles andere auf Grundstellung).
// Inhalt zum Fach 022: digitale Schaltungen, Rechner, Software, Datenbusse, Ausfallsicherheit.
const LESSONS = [
  { g: 'Numbers in a computer' },
  { t: 'Analogue and digital', s: 'A smooth voltage becomes a number', labels: ['Analogue signal', 'Digital value', 'Bits now'],
    set: { mode: 'adc', sig: 'slow', fs: 4, bits: 4 },
    b: `<p>A sensor sends a voltage (orange). It is <b>analogue</b>: it can take any value. The computer measures it again and again and stores each measurement as a <b>number</b> (blue).</p>
<ul><li>The <b>analogue-to-digital converter</b> (A/D converter) does two things: it takes a <b>sample</b>, then rounds it to the nearest step.</li><li>With 4 bits there are only 2⁴ = <b>16 steps</b>. Each step is 0.6 V high here.</li><li>8 bits give 256 steps, 12 bits give 4,096. More bits mean a finer value.</li><li>A <b>D/A converter</b> goes the other way, for example to move a pointer or a valve.</li></ul>`,
    acts: [['bits:3', '3 bits'], ['bits:4', '4 bits'], ['bits:8', '8 bits'], ['fs:12', '12 samples a second'], ['fs:4', '4 samples a second']],
    x: 'Analogue: continuous, any value. Digital: only certain steps, stored as 0 and 1. n bits give 2ⁿ different values: 8 bits = 256.',
    q: { q: 'How many different values can a digital word of 8 bits show?', a: ['256', '8', '16', '128'], c: 0, why: 'Each bit doubles the number: 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 2⁸ = 256.' } },
  { t: 'Sampling too slowly', s: 'When the numbers tell a wrong story', labels: ['Analogue signal', 'Digital value'],
    set: { mode: 'adc', sig: 'wave', fs: 16, bits: 6 },
    b: `<p>This signal swings <b>once per second</b>. With 16 samples a second the blue line follows it well. Now take fewer samples.</p>
<ul><li>The sampling rate must be <b>more than twice</b> the highest frequency in the signal.</li><li>With only 1.1 samples a second, each sample hits the wave a little later. The computer sees a <b>slow wave that does not exist</b>. This is called <b>aliasing</b>.</li><li>Nobody can repair it afterwards. A filter removes the fast parts <b>before</b> the converter.</li></ul>`,
    acts: [['fs:16', '16 per second'], ['fs:4', '4 per second'], ['fs:1.125', '1.1 per second'], ['sig:slow', 'A slow signal']],
    x: 'Two errors of an A/D converter: too few bits give coarse steps, too few samples miss fast changes. The sampling rate must be more than twice the highest signal frequency.',
    q: { q: 'A vibration has a frequency of 50 Hz. What is needed to record it correctly?', a: ['More than 100 samples per second', 'Exactly 50 samples per second', 'At least 25 samples per second', 'Any rate, if there are enough bits'], c: 0, why: 'More than twice the signal frequency. More bits make each sample finer, but do not help if samples are missing.' } },
  { t: 'Counting with 0 and 1', s: 'Binary and hexadecimal', labels: [],
    set: { mode: 'num', num: 173 },
    b: `<p>Every bit has a fixed <b>weight</b>: 1, 2, 4, 8 and so on, doubled each time. Add the weights of all bits that are 1. The blue cubes behind the bits show the sum.</p>
<ul><li><b>Tap a bit</b> in the 3D view to switch it.</li><li>173 = 128 + 32 + 8 + 4 + 1.</li><li>Eight bits are one <b>byte</b>.</li><li>Long binary numbers are hard to read. <b>Hexadecimal</b> writes four bits as one digit, 0 to 9 and A to F. 173 is AD.</li><li><b>BCD</b> (binary coded decimal) stores each decimal digit in its own four bits.</li></ul>`,
    acts: [['num:1', '1'], ['num:10', '10'], ['num:173', '173'], ['num:255', '255']],
    x: 'Binary 1010 = 8 + 2 = 10. The bit with the smallest weight is the least significant bit (LSB), the one with the largest is the most significant bit (MSB).',
    q: { q: 'Which decimal number is binary 1101?', a: ['13', '11', '14', '25'], c: 0, why: '8 + 4 + 0 + 1 = 13.' } },
  { t: 'When a counter is full', s: 'A real problem of the Boeing 787', labels: [],
    set: { mode: 'num', num: 236, count: true },
    b: `<p>The counter runs. At <b>255</b> all eight bits are 1. One more, and it falls back to <b>0</b>. This is an <b>overflow</b>.</p>
<ul><li>Software must expect this. Otherwise time seems to jump backwards.</li><li>In 2015 the FAA found such a counter in the <b>generator control units</b> of the Boeing 787. After <b>248 days</b> of continuous power it overflows, and all units could go into failsafe mode at the same moment. All AC power would be lost.</li><li>The number fits a 32-bit counter with a sign that counts 100 times a second: 2³¹ hundredths of a second are 248.6 days.</li><li>The remedy was simple: switch the power off and on in time, until new software was ready.</li></ul>`,
    acts: [['cnt:250', 'Count from 250'], ['cnt:0', 'Count from 0'], ['play:0', 'Stop'], ['play:1', 'Count']],
    x: 'A memory cell with n bits can only count to 2ⁿ − 1. Several identical computers can fail at the same moment, because they all make the same mistake.',
    q: { q: 'An 8-bit counter stands at 255 and gets one more pulse. What does it show?', a: ['0', '256', '255', '1'], c: 0, why: '256 would need a ninth bit. The counter overflows and starts again at 0.' } },

  { g: 'Logic gates' },
  { t: 'AND, OR, NOT', s: 'The three basic gates', labels: ['Gate', 'The same with switches', 'Output'],
    set: { mode: 'gate', gate: 'AND', a: 1, b: 0 },
    b: `<p>A <b>logic gate</b> makes one output from its inputs. Below it you see the same function built from <b>switches</b>. Flip the inputs and follow the current.</p>
<ul><li><b>AND</b>: output 1 only if <b>all</b> inputs are 1. Two switches in <b>series</b>.</li><li><b>OR</b>: output 1 if <b>at least one</b> input is 1. Two switches in <b>parallel</b>.</li><li><b>NOT</b> (inverter): output is the <b>opposite</b>. A switch that opens when pressed. The small ball at the tip means «inverted».</li></ul>`,
    acts: [['gate:AND', 'AND'], ['gate:OR', 'OR'], ['gate:NOT', 'NOT'], ['ab:00', 'Both inputs 0'], ['ab:10', 'Only A'], ['ab:11', 'Both inputs 1']],
    x: 'Learn the symbols: AND has a straight back and a round nose, OR a curved back and a pointed nose, NOT is a triangle with a small circle. The truth table lists the output for all inputs.',
    q: { q: 'An AND gate has the inputs 1 and 0. What is the output?', a: ['0', '1', 'It depends on the order', 'It alternates'], c: 0, why: 'AND needs a 1 at every input.' } },
  { t: 'NAND, NOR, XOR', s: 'The three others', labels: ['Gate', 'The same with switches', 'Output'],
    set: { mode: 'gate', gate: 'NAND', a: 1, b: 1 },
    b: `<p>A circle at the output turns AND into <b>NAND</b> and OR into <b>NOR</b>. The exclusive OR, <b>XOR</b>, asks if the inputs are different.</p>
<ul><li><b>NAND</b>: output 0 only if all inputs are 1.</li><li><b>NOR</b>: output 1 only if all inputs are 0.</li><li><b>XOR</b>: output 1 if the inputs <b>differ</b>. Useful to compare two computers: 1 means «they disagree».</li><li>Every other gate can be built from NAND gates alone.</li></ul>`,
    acts: [['gate:NAND', 'NAND'], ['gate:NOR', 'NOR'], ['gate:XOR', 'XOR'], ['ab:00', 'Both inputs 0'], ['ab:10', 'Only A'], ['ab:11', 'Both inputs 1']],
    x: 'NAND = NOT AND, NOR = NOT OR. XOR and OR differ in one line of the truth table only: with both inputs 1, OR gives 1 and XOR gives 0.',
    q: { q: 'Which gate gives 1 only if both inputs are 0?', a: ['NOR', 'NAND', 'XOR', 'AND'], c: 0, why: 'NOR is an OR with inverted output. OR gives 0 only if both inputs are 0, so NOR gives 1 there.' } },
  { t: 'Ground spoilers', s: 'Four gates decide', labels: ['Extend', 'Both on ground', 'Armed and idle', 'or reverse'],
    set: { mode: 'spoil', sp: { arm: 1, idle: 1, rev: 0, gl: 0, gr: 0 } },
    b: `<p>The A321neo is about to land. The spoilers are <b>armed</b>, the thrust levers at <b>idle</b>. The spoilers may only rise when <b>both</b> main gears are on the ground.</p>
<ul><li>Put down the left gear, then the right one, and watch the wing.</li><li>The condition reads: both gears down <b>AND</b> (armed <b>AND</b> idle <b>OR</b> reverse).</li><li>Forgot to arm? Selecting <b>reverse</b> still raises the spoilers. That is what the OR gate is for.</li><li>In flight one wrong signal is not enough, because the AND gates need more.</li></ul>`,
    acts: [['sps:air', 'In the air'], ['sps:one', 'Left gear touches'], ['sps:both', 'Both gears down'], ['sps:rev', 'Not armed, reverse']],
    x: 'AND gates protect against an unwanted action: all conditions must be met. OR gates protect against a missing action: one of several signals is enough.',
    q: { q: 'A function must never start because of one single wrong signal. Which gate combines two sensors for this?', a: ['AND', 'OR', 'NOT', 'NOR'], c: 0, why: 'With AND both sensors must give the signal. With OR a single faulty sensor would start the function.' } },
  { t: 'A circuit that remembers', s: 'From gates to memory', labels: ['Stored bit', 'Crossed wires'],
    set: { mode: 'mem' },
    b: `<p>A fault lasts only a moment, but the caution light must <b>stay on</b> until the crew resets it. Two NOR gates can do that: the output of each is an input of the other.</p>
<ul><li>Press <b>Fault occurs</b>. The light comes on and stays on after the signal has gone.</li><li>Press <b>Reset</b>. The light goes out and stays out.</li><li>The circuit stores <b>one bit</b>. It is called a <b>flip-flop</b> or latch.</li><li>Fast memory consists of many millions of such cells. Without power each cell <b>forgets</b> its bit.</li></ul>`,
    acts: [['set:1', 'Fault occurs'], ['rst:1', 'Reset']],
    x: 'A gate forgets at once, a flip-flop keeps its state: it stores one bit as long as it has power.',
    q: { q: 'What does a flip-flop do?', a: ['It stores one bit', 'It converts analogue to digital', 'It adds two numbers', 'It amplifies a signal'], c: 0, why: 'Its output stays as it is until a set or reset signal arrives.' } },

  { g: 'Inside a computer' },
  { t: 'What is in the box', s: 'CPU, memory, input and output', labels: ['Processor', 'ROM', 'RAM', 'Input', 'Output', 'Data bus'],
    set: { mode: 'cpu', view: 'all', ias: 150 },
    b: `<p>The lid of this computer is off. It has one job: warn if the airspeed falls below <b>130 kt</b>. A computer is a machine that handles data by following a list of instructions.</p>
<ul><li><b>CPU</b> (central processing unit): the control unit directs, the <b>ALU</b> (arithmetic logic unit) calculates and compares, registers hold the numbers in use.</li><li><b>Memory</b>: ROM holds the program, RAM the changing data.</li><li><b>Input and output</b> connect the box with sensors, displays and other computers.</li><li>The gold tracks between them are the <b>internal bus</b>. All parts share it, one after the other.</li><li>In an aircraft the box is an <b>LRU</b>, a line replaceable unit. It is changed as a whole.</li></ul>`,
    acts: [['view:cpu', 'Processor'], ['view:mem', 'Memory'], ['view:io', 'Input and output'], ['view:all', 'Whole computer']],
    x: 'CPU = control unit + ALU + registers. The clock sets the pace. Hardware is what you can touch, software is the program and data.',
    q: { q: 'Which part of the CPU does the calculations and comparisons?', a: ['The arithmetic logic unit (ALU)', 'The control unit', 'The ROM', 'The clock'], c: 0, why: 'The control unit fetches and decodes the instructions, the ALU carries out the arithmetic and logic.' } },
  { t: 'One instruction after another', s: 'Fetch, decode, execute', labels: ['Processor', 'ROM', 'Input', 'Output'],
    set: { mode: 'cpu', view: 'all', ias: 124 },
    b: `<p>Watch the yellow packet. Each line of the program runs in three phases: <b>fetch</b> it from memory, <b>decode</b> it, <b>execute</b> it.</p>
<ul><li>Line 1 reads the airspeed, line 2 stores it in RAM.</li><li>Line 3 subtracts 130 in the ALU. Is the result negative?</li><li>Line 4 switches the warning on or off, line 5 jumps back to the start.</li><li>Here one line takes four seconds. A real processor does <b>many millions</b> per second.</li></ul>`,
    acts: [['ias:150', 'Airspeed 150 kt'], ['ias:124', 'Airspeed 124 kt'], ['t:0', 'Line 1'], ['t:8', 'Line 3: compare'], ['t:12', 'Line 4: warning']],
    x: 'The cycle is always the same: fetch, decode, execute. The computer only does what the program says. If the airspeed at the input is wrong, the output is wrong as well.',
    q: { q: 'What is the correct order when a CPU works on an instruction?', a: ['Fetch, decode, execute', 'Decode, fetch, execute', 'Execute, fetch, decode', 'Fetch, execute, decode'], c: 0, why: 'First the instruction comes from memory, then the control unit interprets it, then it is carried out.' } },
  { t: 'ROM and RAM', s: 'What survives a power cut', labels: ['ROM', 'RAM'],
    set: { mode: 'cpu', view: 'mem', ias: 150, t: 8 },
    b: `<p>Two kinds of memory sit on this side of the board. Switch the power off and compare them.</p>
<ul><li><b>RAM</b> (random access memory) is <b>volatile</b>: it is empty after a power cut. It can be read and written at any time.</li><li><b>ROM</b> (read-only memory) is <b>non-volatile</b>: the program is still there. In normal work it can only be read.</li><li><b>EEPROM</b> and <b>flash memory</b> are non-volatile too, but can be rewritten electrically. Navigation databases and maintenance records are stored this way.</li><li>After a power cut the computer starts again at line 1, with empty RAM.</li></ul>`,
    acts: [['pow:0', 'Power off'], ['pow:1', 'Power on'], ['view:mem', 'Memory'], ['view:all', 'Whole computer']],
    x: 'RAM: volatile, read and write, working data. ROM: non-volatile, read only, program. A navigation database survives a power cut, a value in RAM does not.',
    q: { q: 'Which memory loses its content when the power fails?', a: ['RAM', 'ROM', 'EEPROM', 'Flash memory'], c: 0, why: 'RAM is volatile. The three others keep their content without power.' } },
  { t: 'Software in five levels', s: 'The worse the result, the more proof', labels: ['Level A', 'Level C', 'Level E'],
    set: { mode: 'dal', view: 'all' },
    b: `<p>Software does not wear out. It contains mistakes or it does not. So the authority asks for <b>proof of careful work</b>, and more of it where a mistake would be worse. Each sheet is one objective.</p>
<ul><li><b>Level A</b>: failure could be <b>catastrophic</b>. 71 objectives.</li><li><b>B</b> hazardous, 69. <b>C</b> major, 62. <b>D</b> minor, 26.</li><li><b>Level E</b>: no effect on safety, for example films for the passengers. No objectives.</li><li>The document is <b>DO-178C</b>, in Europe <b>ED-12C</b>.</li><li>The number on each stand is the allowed probability of the <b>failure condition</b> of the whole system, not of the software.</li></ul>`,
    acts: [['view:a', 'Level A'], ['view:e', 'Level E'], ['view:all', 'All levels']],
    x: 'The software level follows from the failure condition: A catastrophic, B hazardous, C major, D minor, E no safety effect. Catastrophic must be extremely improbable: 10⁻⁹ per flight hour or less.',
    q: { q: 'Which level does software need if its failure could be catastrophic?', a: ['Level A', 'Level E', 'Level C', 'Level D'], c: 0, why: 'A is the strictest level, E has no requirements.' } },

  { g: 'Data buses' },
  { t: 'One pair of wires', s: 'Computers of the A321neo talk', labels: ['ADIRU 1', 'DMC 1', 'ELAC 1', 'FMGC 1', 'FAC 1'],
    set: { mode: 'bay', view: 'bay', src: 'ADIRU 1' },
    b: `<p>You look into the avionics bay below the cockpit of the A321neo. The green unit <b>sends</b>, the blue ones <b>listen</b>. Tap a computer or choose one.</p>
<ul><li>ADIRU 1 measures air data and attitude. Displays, autopilot, flight controls and transponder all need the same values.</li><li>Without a bus every value would need its own wires to every user. On a <b>data bus</b> many values follow each other on <b>one pair of wires</b>.</li><li>Less wiring means less weight and fewer connectors that can fail.</li><li>The standard here is <b>ARINC 429</b>: <b>one transmitter, up to 20 receivers</b>, and data flows in one direction only. For an answer a second bus is needed.</li></ul>`,
    acts: [['src:ADIRU 1', 'ADIRU 1 sends'], ['src:ADIRU 2', 'ADIRU 2 sends'], ['src:MMR 1', 'ILS receiver sends'], ['src:RA 1', 'Radio altimeter sends'], ['src:DMC 1', 'To the display']],
    x: 'ARINC 429: one-way (simplex), one transmitter, maximum 20 receivers, 12.5 or 100 kbit/s. Two-way traffic needs two buses.',
    q: { q: 'How many transmitters are allowed on one ARINC 429 bus?', a: ['1', '2', '20', 'Any number'], c: 0, why: 'One transmitter and up to 20 receivers. 20 is the limit for the receivers.' } },
  { t: 'The 32-bit word', s: 'What travels on the wire', labels: ['Transmitter', 'Receiver', 'Twisted pair'],
    set: { mode: 'wire', view: 'all', val: 250 },
    b: `<p>Each value travels as a <b>word of 32 bits</b>. Bit 1 leaves first, on the right. Watch the marker walk through the word.</p>
<ul><li><b>Label</b> (bits 1 to 8): <b>what</b> it is. Octal 206 means computed airspeed.</li><li><b>SDI</b> (9, 10): which source or destination.</li><li><b>Data</b> (11 to 29): the value. Here bit 29 is the sign.</li><li><b>SSM</b> (30, 31): sign or <b>status</b>, can the value be used?</li><li><b>P</b> (32): parity, a check.</li><li>A 1 is a pulse of +10 V between the wires, a 0 one of −10 V. In the middle of each bit the voltage <b>returns to zero</b>.</li></ul>`,
    acts: [['val:ias:250', '250 kt'], ['val:ias:140', '140 kt'], ['val:alt:35000', 'Altitude 35,000 ft'], ['view:word', 'The word'], ['view:cable', 'The cable']],
    x: 'ARINC 429 word: 32 bits. Label 1–8 (octal), SDI 9–10, data 11–29, SSM 30–31, parity 32. The wires are twisted and shielded against interference.',
    q: { q: 'What does the label of an ARINC 429 word tell the receiver?', a: ['Which kind of data the word contains', 'Whether the word was sent without error', 'The value of the data', 'The time of transmission'], c: 0, why: 'The label names the parameter. The parity bit checks for errors and the data field holds the value.' } },
  { t: 'Parity finds one wrong bit', s: 'But not two', labels: ['Receiver', 'Parity bit'],
    set: { mode: 'wire', view: 'word', val: 250 },
    b: `<p>The transmitter counts the ones in the word. The last bit makes their number <b>odd</b>. The receiver counts again. <b>Tap a bit</b> to disturb it.</p>
<ul><li><b>One</b> wrong bit: the number of ones is even. The receiver <b>rejects the word</b> and waits for the next one.</li><li><b>Two</b> wrong bits: the number is odd again. The error is <b>not found</b>, a wrong airspeed appears.</li><li>Parity can find an error but <b>not repair</b> it. It does not know which bit is wrong.</li></ul>`,
    acts: [['flips:', 'No error'], ['flips:26', 'One wrong bit'], ['flips:26,24', 'Two wrong bits'], ['view:all', 'Look at the display']],
    x: 'ARINC 429 uses odd parity: the total number of ones, parity bit included, is odd. One wrong bit is detected, two wrong bits are not.',
    q: { q: 'A receiver uses odd parity. Which word does it reject?', a: ['A word with 14 ones', 'A word with 13 ones', 'A word with 1 one', 'A word with 21 ones'], c: 0, why: '14 is even, so at least one bit must be wrong.' } },
  { t: 'Red flag instead of a value', s: 'The status bits', labels: ['Receiver', 'Transmitter'],
    set: { mode: 'wire', view: 'all', val: 250, ssm: 'ok' },
    b: `<p>The word can arrive perfectly and still be useless, because the <b>sensor</b> has a problem. Then the transmitter says so in the <b>SSM</b>.</p>
<ul><li><b>Normal operation</b>: the display shows the value.</li><li><b>No computed data</b>: the source works, but it has no reliable value, for example an airspeed at standstill.</li><li><b>Failure warning</b>: the source has found a fault in itself.</li><li>The display then takes the number away. In this model it shows a <b>red flag</b>. <b>No value is better than a wrong one.</b></li></ul>`,
    acts: [['ssm:ok', 'Normal operation'], ['ssm:ncd', 'No computed data'], ['ssm:fail', 'Failure warning'], ['view:rx', 'The display']],
    x: 'Parity protects the way, the SSM describes the source. A wrong value with a good status is the dangerous case: only a comparison with a second source can find it.',
    q: { q: 'Which part of an ARINC 429 word says that the source cannot deliver a valid value?', a: ['The sign/status matrix (SSM)', 'The label', 'The parity bit', 'The SDI'], c: 0, why: 'The SSM carries the status, for example «no computed data» or «failure warning».' } },
  { t: 'A network like in an office', s: 'AFDX in the A350', labels: ['Switch', 'Displays', 'Tail', 'Computers'],
    set: { mode: 'net', view: 'all' },
    b: `<p>The A350 uses <b>AFDX</b> (ARINC 664), an <b>Ethernet</b> made for aircraft. All units are connected to <b>switches</b>. A switch reads the address and passes each message on.</p>
<ul><li><b>100 Mbit/s</b>: a thousand times faster than ARINC 429.</li><li>Both directions at once: <b>full duplex</b>.</li><li>Normal Ethernet cannot promise <b>when</b> a message arrives. In AFDX every connection is planned in advance as a <b>virtual link</b> with its own share of the capacity. So the longest delay is known.</li><li>Many functions can share a few powerful computers. This is <b>integrated modular avionics</b> (IMA).</li></ul>`,
    acts: [['view:all', 'Whole aircraft'], ['view:front', 'Front'], ['view:tail', 'Tail'], ['view:top', 'From above']],
    x: 'AFDX (ARINC 664 part 7): switched Ethernet, full duplex, 100 Mbit/s, guaranteed bandwidth by virtual links, two redundant networks. Used in the A380, A350 and Boeing 787.',
    q: { q: 'What is the main difference between AFDX and normal Ethernet?', a: ['The bandwidth and maximum delay of each link are guaranteed', 'It sends in one direction only', 'It is slower than ARINC 429', 'It works without switches'], c: 0, why: 'Virtual links reserve capacity for each connection. This makes the network predictable.' } },
  { t: 'Network A and network B', s: 'Every message travels twice', labels: ['Switch A2', 'Displays'],
    set: { mode: 'net', view: 'top', swA: true },
    b: `<p>There are <b>two</b> complete networks, blue and orange. Every message is sent on both. Now switch <b>A2</b> has failed.</p>
<ul><li>The copy on network A ends at the failed switch. The copy on network B arrives.</li><li>The receiver takes the <b>first valid</b> copy and drops the second.</li><li>No switch-over is needed, so <b>no time is lost</b>.</li><li>Messages are only lost when both ways are broken.</li></ul>`,
    acts: [['net:ok', 'All working'], ['net:sw', 'Switch A2 fails'], ['net:a', 'Network A fails'], ['net:ab', 'A and B fail'], ['view:all', 'Whole aircraft']],
    x: 'Redundant networks run in parallel, not in standby. «First valid wins»: the receiver uses the copy that arrives first.',
    q: { q: 'One AFDX network fails completely. What happens to the data?', a: ['It still arrives over the second network', 'All computers must be restarted', 'It arrives after a manual switch-over', 'Only the displays go on working'], c: 0, why: 'Every message is always sent on both networks at the same time.' } },

  { g: 'Why there is more than one' },
  { t: 'One, two or three', s: 'Fail-passive and fail-operational', labels: ['Computers', 'Output'],
    set: { mode: 'vote', n: 1 },
    b: `<p>The pilot demands 5° of elevator. <b>Tap a computer</b> or use the button to make it fail. Compare the three layouts.</p>
<ul><li><b>One</b> computer: a wrong value goes straight to the elevator. Nobody notices.</li><li><b>Two</b> computers and a comparator: the difference is found, but not <b>which</b> one is right. The system switches off. It is <b>fail-passive</b>.</li><li><b>Three</b> computers and a voter: two against one. The faulty one is locked out, the work goes on. It is <b>fail-operational</b>.</li></ul>`,
    acts: [['n:1', 'One computer'], ['n:2', 'Two computers'], ['n:3', 'Three computers'], ['f:hard', 'Computer 1 fails'], ['f:', 'Repair all'], ['view:elev', 'Look at the elevator']],
    x: 'Fail-passive: after a failure the function is lost, but without a dangerous output. Fail-operational: after one failure the function continues.',
    q: { q: 'What is a system called that continues to work after one failure?', a: ['Fail-operational', 'Fail-passive', 'Fail-hard', 'Simplex'], c: 0, why: 'A fail-passive system also prevents a wrong output, but it switches itself off.' } },
  { t: 'Two against one', s: 'How a voter decides', labels: ['Computers', 'Output'],
    set: { mode: 'vote', n: 3 },
    b: `<p>The voter takes the <b>middle</b> of the three values. A single wrong value is always at the edge, so it never reaches the elevator.</p>
<ul><li>First failure: the voter locks the odd one out. Two are left.</li><li>Second failure: two values differ. Now there is no majority, and the system switches off.</li><li>If each computer fails once in 10,000 hours, two <b>independent</b> failures in the same hour have a probability of 1 in 100 million, and three 1 in a million million.</li><li>This only holds if the failures are really independent. The next lesson shows the catch.</li></ul>`,
    acts: [['f:', 'All good'], ['f:hard', 'First failure'], ['f:two', 'Second failure'], ['n:2', 'Only two computers']],
    x: 'For independent failures multiply the probabilities: 10⁻⁴ × 10⁻⁴ = 10⁻⁸. With three channels one failure can be found and isolated, with two only found.',
    q: { q: 'Two computers each fail with a probability of 10⁻⁴ per hour, independently. How likely is it that both fail in the same hour?', a: ['10⁻⁸', '2 × 10⁻⁴', '10⁻²', '10⁻⁴'], c: 0, why: 'Independent probabilities are multiplied: 10⁻⁴ × 10⁻⁴ = 10⁻⁸.' } },
  { t: 'The same mistake three times', s: 'Common mode failure', labels: ['Computers', 'Output'],
    set: { mode: 'vote', n: 3, same: true },
    b: `<p>All three computers run the <b>same software</b> (SW A). It has a hidden mistake that appears only in one rare situation. Trigger it.</p>
<ul><li>All three fail <b>at the same moment</b>. This is a <b>common mode failure</b>. Three boxes do not help.</li><li>It happened to the first <b>Ariane 5</b> rocket in 1996: both inertial systems had identical hardware and software. A number was too large for its memory cell, and both failed within less than a tenth of a second.</li><li>The answer is <b>dissimilar redundancy</b>: different software, different processors, different teams. Then only one fails.</li></ul>`,
    acts: [['sw:same', 'Same software'], ['sw:diff', 'Different software'], ['bug:1', 'Rare situation'], ['bug:0', 'Repair all']],
    x: 'Redundancy protects against random failures of hardware. Only dissimilar design also protects against a mistake in the design or the software.',
    q: { q: 'Which measure protects best against the same software error in all channels?', a: ['Different software in the channels', 'A fourth identical computer', 'A larger memory', 'A faster data bus'], c: 0, why: 'Identical computers make identical mistakes, no matter how many there are.' } },
  { t: 'Command and monitor', s: 'A computer that watches itself', labels: ['Computers', 'Output'],
    set: { mode: 'vote', n: 'cm' },
    b: `<p>Airbus builds each flight control computer with two channels. <b>Command</b> moves the control surface, <b>monitor</b> calculates the same and compares.</p>
<ul><li>If the two disagree, the computer <b>switches itself off</b>. It does not matter which channel was wrong.</li><li>A second computer waits in <b>standby</b> and takes over.</li><li>Command and monitor use different software.</li><li>So every computer is fail-passive, and the pair is fail-operational.</li></ul>`,
    acts: [['f:', 'All good'], ['f:hard', 'Command 1 is wrong'], ['f:mon', 'Monitor 1 is wrong'], ['f:both', 'Computer 2 fails too']],
    x: 'COM/MON: two channels in one box, a comparison, and shutdown on disagreement. The next computer takes over.',
    q: { q: 'The monitor channel is faulty, the command channel is correct. What does the computer do?', a: ['It switches off, because the channels disagree', 'It goes on, because the command is correct', 'It takes the average', 'It uses the monitor value'], c: 0, why: 'The comparison only shows that they differ, not which one is right. Another computer takes over.' } },
  { t: 'Seven computers for the A321neo', s: 'All ideas together', labels: ['ELAC', 'SEC', 'FAC', 'Elevators', 'Ailerons', 'Spoilers', 'Rudder'],
    set: { mode: 'bay', view: 'fc', dead: [] },
    b: `<p>Lines run from the computers to the control surfaces: <b>ELAC</b> (blue), <b>SEC</b> (orange) and <b>FAC</b> (violet). Take them away one by one.</p>
<ul><li>2 ELAC: elevators and ailerons. 3 SEC: spoilers, and the elevators as a reserve. 2 FAC: rudder functions.</li><li>ELAC 2 normally moves the elevators. If it fails, <b>ELAC 1</b> takes over, then <b>SEC 2</b>, then <b>SEC 1</b>.</li><li>ELAC and SEC are <b>dissimilar</b>: different hardware and different software.</li><li>With both ELAC lost, the ailerons stop. The aircraft still rolls with the <b>spoilers</b>.</li></ul>`,
    acts: [['dead:', 'All working'], ['dead:ELAC 2', 'ELAC 2 fails'], ['dead:ELAC 2,ELAC 1', 'Both ELAC fail'], ['dead:ELAC 2,ELAC 1,SEC 2', 'And SEC 2'], ['view:fcb', 'The computers']],
    x: 'Good redundancy has more than one unit, dissimilar designs, separate power supplies and separate wiring. What the control laws do after such failures is shown in the model «Fly-by-Wire».',
    q: { q: 'Both ELAC of an A320 family aircraft have failed. How is roll control still possible?', a: ['With the spoilers, through the SEC', 'With the ailerons, through the FAC', 'Not at all', 'With the flaps'], c: 0, why: 'The SEC control the spoilers. They are a different type of computer and do not share the fault of the ELAC.' } },
];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'bordrechner', open: openLesson, act, isActive }); }
function openLesson(k) {
  const s = LESSONS.filter(x => x.t)[k].set; Object.assign(S, { sig: 'slow', fs: 4, bits: 4, count: false, gate: 'AND', a: 0, b: 0, q: 0, set: 0, rst: 0, ias: 150, power: true, par: 'ias', val: 250, ssm: 'ok', flip: [], src: 'ADIRU 1', dead: [], cutA: false, cutB: false, swA: false, n: 3, faults: [], bug: false, same: true, play: true });
  for (const x in s) if (x !== 'mode' && x !== 'view' && x !== 't') S[x] = x === 'sp' ? Object.assign({}, s.sp) : Array.isArray(s[x]) ? s[x].slice() : s[x]; setMode(s.mode, s.t || 0, s.view); syncUi();
}
