/** @OnlyCurrentDoc */
function exportSentences() {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Sentences')
  if (!sheet) throw Error('Name the content tab Sentences.')
  const [headers, ...rows] = sheet.getDataRange().getDisplayValues()
  const fields = 'id de en level topic subtopic grammar category vocabulary chunk function register family'.split(' ')
  if (headers.length !== fields.length || fields.some(k => !headers.includes(k)) || !rows.length)
    throw Error('Check headers and data against starter.csv')
  const seen = new Set()
  const data = rows.map((values,i) => {
    const row = {}
    headers.forEach((key,j) => row[key] = values[j])
    if (values.some(v => !v.trim()) || seen.has(row.id) || row.id.trim() !== row.id)
      throw Error('Missing value or invalid ID at row ' + (i+2))
    seen.add(row.id)
    return row
  })
  const url = 'data:application/json;base64,' + Utilities.base64Encode(JSON.stringify(data,null,2), Utilities.Charset.UTF_8)
  const html = HtmlService.createHtmlOutput('<a download="sentences.json" href="' + url + '">Download '+data.length+' sentences</a>')
  SpreadsheetApp.getUi().showModalDialog(html, 'GermanGPT')
}
