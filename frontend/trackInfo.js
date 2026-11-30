import { getAnnotations, getNotes, getSections } from "./annotations.js";
import { formatTime } from "./utils.js";
import { getCurrentTime, getDuration } from "./musicService.js";
import { updateBar } from "./slider.js";
let counter = 0;
let sectionCounter = 0;
//get the notes
let notes;
let nextTime;
const sections = getSections();
let activeSection;
let annotations;
//updates the track name, duration time, composer. 
export function updateTrack() {
    annotations = getAnnotations();
    notes = getNotes();
    nextTime = notes[counter + 1]?.time;
    activeSection = sections[0]?.div;
    if (activeSection)
        activeSection.id = "activeSection";
    //get the div element that stores the track information. 
    const trackname = document.getElementById("trackName");
    //get the composer div so we can set the composer
    const header = document.getElementById("composer");
    //set the track name
    trackname.textContent = annotations.title;
    trackname.href = annotations.uri;
    //get the composer from the attributes section. 
    const composer = annotations.composer;
    //if there is a composer set the composer in the heading
    if (composer)
        header.textContent = composer;
    //get the duration object from the DOM
    const duration = document.getElementById("duration");
    //get the duration from the queued object, which is in millseconds. convert to seconds. 
    const time = annotations.duration;
    //set the duration for the track. 
    duration.textContent = formatTime(time);
}
export function updateProgress() {
    //get the element time is stored in
    let time = document.getElementById("pbTime");
    const curTime = getCurrentTime();
    //update its text. 
    time.textContent = formatTime(curTime);
    const duration = getDuration();
    //if we run this when duration is not initialized, get a bunch of css errors. 
    if (duration > 0) {
        //calculate how far the bar should be moved
        const percent = (curTime / duration) * 100;
        //update the bar state
        updateBar(percent);
    }
    const noteDiv = document.getElementById("notes");
    //need to handle playbackstates where someone jumps backwards in the bar. 
    //the breakpoint has been passed, check 
    if (curTime > nextTime && counter < notes.length - 1) {
        counter++;
        const nextNotes = notes[counter + 1]?.time;
        if (nextNotes)
            nextTime = nextNotes;
        //need to handle playback state updates where someone jumps ahead in the bar. 
        while (curTime > nextTime && counter < notes.length - 1) {
            counter++;
            nextTime = notes[counter]?.time;
        }
        noteDiv.textContent = notes[counter]?.note;
        if (annotations.listenerType === "vocal") {
            const translationDiv = document.getElementById("translation");
            translationDiv.textContent = notes[counter]?.translation;
        }
    }
    else if (counter > 0 && curTime < notes[counter]?.time) {
        //if the curTime lower than the time on current notes, we need to decrement until its not
        while (counter > 0 && curTime < notes[counter]?.time) {
            counter--;
        }
        //update the next time after all the counter adjustments. has to be at the counter, because we stop when the last value is below the counter value. 
        nextTime = notes[counter + 1]?.time;
        noteDiv.textContent = notes[counter]?.note;
        if (annotations.listenerType === "vocal") {
            const translationDiv = document.getElementById("translation");
            translationDiv.textContent = notes[counter]?.translation;
        }
    }
    //if the section exists, and the time is higher than end time of the current section increment the counter. 
    while (sections[sectionCounter] && curTime > sections[sectionCounter].time) {
        sectionCounter++;
    }
    while (sectionCounter > 0 && curTime < sections[sectionCounter - 1].time) {
        sectionCounter--;
    }
    //now that the counter is updated, update the active section
    if (activeSection) {
        activeSection.id = "";
        activeSection = sections[sectionCounter]?.div;
        //because we're assigning this from a array that may be out of bounds, and we have to check it exists after re assigning it
        if (activeSection)
            activeSection.id = "activeSection";
    }
}
//# sourceMappingURL=trackInfo.js.map