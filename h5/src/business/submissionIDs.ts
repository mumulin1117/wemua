/** Only JSON-owned intent identifiers; a media UUID is not a submission claim. */
export function containsSubmissionID(value:unknown,id:string):boolean {
 if(Array.isArray(value))return value.some(v=>containsSubmissionID(v,id));
 if(!value||typeof value!=='object')return false;
 return Object.entries(value).some(([key,v])=>['id','submissionID','mediaOperationID','editorID'].includes(key)?v===id:containsSubmissionID(v,id));
}
