const paths={
duo:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 6 0 0 1 14 0M16 4a3.5 3.5 0 0 1 0 7m2 3q4 1 4 6',
cpu:'M4 7h16v13H4zM12 7V3M9 12v1m6-1v1m-6 3h6M2 11v5m20-5v5',
swap:'M3 7h17l-4-4M21 17H4l4 4',
zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
film:'M3 4h18v16H3zM3 8h18M8 4v4m8-4v4m-6 3 6 3-6 3z',
card:'M3 5h18v14H3zM3 17l5-5 4 4 4-6 5 7M8 9h.1',
flag:'M5 22V3q4-3 8 0t7 0v10q-3 3-7 0t-8 0',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
lemon:'M3 18C1 6 12 2 19 4Q24 11 18 17Q13 23 4 21ZM7 15q1-5 6-7',
heart:'M12 21 3 12Q-1 6 5 3q4-2 7 3 3-5 7-3 6 3 2 9Z',
play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
pause:'M6 4h4v16H6zM14 4h4v16h-4z',
left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7',up:'M12 20V4m-7 7 7-7 7 7',down:'M5 9l7 7 7-7',
close:'M6 6l12 12M6 18 18 6',add:'M4 12h16M12 4v16',tick:'M4 13l5 5L20 6',
retry:'M4 9a8.5 8.5 0 1 1 0 6M4 3v6h6',install:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
global:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20z',
share:'M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3',
copy:'M9 8h12v13H9zM5 16H3V3h12v2',
audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4.8 2.4Q12 12.5 12 14m0 3v.1',
book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
fish:'M2 12c4-8 11-8 16-2l4-4v12l-4-4C13 20 6 20 2 12Zm6-1v.2m5-4q-3 5 0 10',
burger:'M3 10a9 7 0 0 1 18 0zM2 13l4-1 5 3 4-3 7 1M3 17h18q0 4-4 4H7q-4 0-4-4zM10 6h.1M14 7h.1',
daily:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM8 3v4m8-4v4M3 10h18m-12 5 2 2 4-4',
timer:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8v5l3 2M9 1h6',
blade:'M15 6l-3 3 5 5-8 8-8-8L14 1l2 1q2 2-1 4ZM5 14h.1',
star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
award:'M7 3h10v7a5 5 0 1 1-10 0zM7 5H2q0 7 6 7m9-7h5q0 7-6 7M12 15v5m-4 1h8',
keys:'M2 5h20v14H2zm4 5h.1m4 0h.1m4 0h.1m4 0h.1m-10 5h8',
home:'M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7',
mail:'M2 5h20v14H2zM3 6l9 7 9-7',
easy:'M3 18c0-9 5-12 18-15q0 18-15 17M3 22l10-11',
normal:'M14 2 4 14h7l-1 8 10-12h-7z',
hard:'M12 22c-8 0-11-9-6-15 0 4 3 4 3 4S13 8 12 2c8 4 13 20 0 20Zm0 0c-4-1-3-5 0-8 3 3 4 7 0 8z'
}
export function icon(id){
 if(!paths[id])throw Error(id)
 return `<svg aria-hidden="true" class="ico" width="22" height="22" viewBox="0 0 24 24" fill="${['play','pause'].includes(id)?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
}
export const mini=(id,label,img=id)=>`<button type="button" data-act="${id}" aria-label="${label}" title="${label}" class="mini">${icon(img)}</button>`
export const action=(id,label,img,cls='button')=>`<button type="button" class="${cls}" data-act="${id}">${icon(img)}<span>${label}</span></button>`
