import { seekToTime } from "./musicService.js";
const sections = [];
let annotations;
//holds the notes for the sections
const notes = [];
export function createAnnotations(request) {
    annotations = request;
    const mapType = annotations.listenerType;
    //holds the column titles for the sections
    const columns = [];
    //get the div element that stores the track information. 
    const sectionDiv = document.getElementById("sections");
    for (const curSection of annotations.sections) {
        //create the parent div, append it to the dom
        let parentDiv = document.createElement("div");
        parentDiv.classList.add("section");
        sectionDiv.append(parentDiv);
        //add the parent div to the sections array need it to style the active div
        sections.push({ div: parentDiv, time: curSection.endtime });
        //create the measure div, set its text, append it to the parent
        let measureDiv = document.createElement("div");
        measureDiv.textContent = curSection.measure;
        measureDiv.classList.add("measure");
        parentDiv.append(measureDiv);
        //create the childDiv, set its text, append it to the parent
        let textDiv = document.createElement("div");
        textDiv.textContent = curSection.sectionname;
        textDiv.classList.add("sectionText");
        parentDiv.append(textDiv);
        //store the start time for the section in its data set so we can reference it on click
        parentDiv.dataset.time = String(curSection.starttime);
        parentDiv.addEventListener("click", () => {
            //seek on clicking the div
            seekToTime(Number(parentDiv.dataset.time));
            //adding a timer for a short animation to show that the seeking worked
            parentDiv.classList.add("seek-success");
        });
        parentDiv.addEventListener("animationend", () => {
            parentDiv.classList.remove("seek-success");
        });
        //calculate how long each section is, and then add it to the array for doing output. 
        const duration = curSection.endtime - curSection.starttime;
        columns.push(`${duration}fr`);
        //if the note isn't null, push it to the array, otherwise push an empty string. 
        notes.push({
            note: curSection.notes ?? "",
            translation: curSection.translation ?? "",
            time: curSection.starttime
        });
    }
    //iterate over the comments, add each to the notes section, then sort it. 
    //get the comments
    const comments = request.comments;
    //iterate over the comments add each to the notes array
    comments.forEach((com) => {
        if (com.notes || com.translation) {
            notes.push({
                note: com.notes ?? "",
                translation: com.translation ?? "",
                time: com.starttime
            });
        }
    });
    //sort the notes array. after shoving in all the comments
    notes.sort((a, b) => a.time - b.time);
    //set the width based on the size of each container
    sectionDiv.style.gridTemplateColumns = columns.join(" ");
    //set the starting text for note div. 
    const noteDiv = document.getElementById("notes");
    noteDiv.textContent = notes[0]?.note;
    if (mapType === "vocal") {
        const translationDiv = document.createElement("div");
        translationDiv.id = "translation";
        const targetDiv = document.getElementById("textDisplay");
        translationDiv.textContent = notes[0]?.translation;
        targetDiv.append(translationDiv);
    }
    //get the key bar
    const keyBar = document.getElementById("keyBar");
    //iterate over the keys, getting each and putting them in a div. 
    for (const curKey of request.keys) {
        const keyDiv = document.createElement("div");
        keyDiv.classList.add("key");
        keyDiv.textContent = curKey.keytext;
        const position = (curKey.starttime / request.duration) * 100;
        keyDiv.style.left = `${position}%`;
        keyBar.append(keyDiv);
    }
}
export function getAnnotations() {
    return annotations;
}
export function getNotes() {
    return notes;
}
export function getSections() {
    return sections;
}
//# sourceMappingURL=annotations.js.map