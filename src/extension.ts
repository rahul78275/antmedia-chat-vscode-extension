// File: src/extension.ts
import * as vscode from 'vscode';


export function activate(context: vscode.ExtensionContext) {
  console.log("Activating AntMedia Chat extension");

  // Dummy tree view registration to prevent blank tree warning
  const dummyTreeDataProvider: vscode.TreeDataProvider<string> = {
    getTreeItem: (element: string) => new vscode.TreeItem(element),
    getChildren: () => Promise.resolve([]),
  };

  vscode.window.registerTreeDataProvider('antmedia.emptyView', dummyTreeDataProvider);



  const openChatCommand = vscode.commands.registerCommand('antmedia-chat.openChat', () => {
    const panel = vscode.window.createWebviewPanel(
      'antmediaChat',
      'AntMedia Chat',
      vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'assets')]
      }
    );

    panel.webview.html = getWebviewContent(panel.webview, context.extensionUri);
  });

  context.subscriptions.push(openChatCommand);

  // Automatically open WebView when view is activated
  vscode.commands.executeCommand('antmedia-chat.openChat');
}

function getWebviewContent(panel: vscode.Webview, extensionUri: vscode.Uri): string {
   const scriptUri = panel.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, 'assets/js', 'webrtc_adaptor.js')
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Chat</title>
  <style>
    body { font-family: sans-serif; margin: 0; padding: 0; }
    #chat { height: 80vh; overflow-y: scroll; padding: 10px; border: 1px solid #ddd; }
    #form { display: flex; margin-top: 10px; }
    #message { flex: 1; padding: 5px; }
    #send { padding: 5px 10px; }
  </style>
</head>
<body>
  <h2>Chat</h2>
  <div id="chat"></div>
  <form id="form">
    <input id="message" type="text" placeholder="Type a message..." />
    <button id="send" type="submit">Send</button>
  </form>
    
<script type="module" lang="javascript">
	import { WebRTCAdaptor } from "${scriptUri}"

    const chatDiv = document.getElementById('chat');
    const messageInput = document.getElementById('message');
    const form = document.getElementById('form');

    let webRTCAdaptor;
    let room = 'vscode-chat-room';
    let roomOfStream = new Array();

    function appendMessage(sender, message) {
      const el = document.createElement('div');
      el.textContent = sender + " : " +  message; 
      // '\${sender}: \${message}';
      chatDiv.appendChild(el);
      chatDiv.scrollTop = chatDiv.scrollHeight;
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      const msg = messageInput.value;
      if (msg.trim()) {
        webRTCAdaptor.sendData(room, msg);
        appendMessage('Me', msg);
        messageInput.value = '';
      }
    });

    webRTCAdaptor = new WebRTCAdaptor({
      websocket_url: "wss://ams.interactivecomms.com:5443/WebRTCAppEE/websocket",
      isPlayMode: false,
      mediaConstraints: { video: false, audio: false },
      dataChannelEnabled: true,
      onlyDataChannel:true,
      callback: (info, obj) => {
      console.log("cb", info, obj)
        if (info === 'initialized') {
          webRTCAdaptor.joinRoom(room);
        } else if(info === "joinedTheRoom") {
          console.log("joined the room", obj);
          
          room = obj.ATTR_ROOM_NAME;

          webRTCAdaptor.play(room);
        } else if (info === 'data_received') {
         console.log("data_received", obj.data);
          appendMessage('Peer', obj.data);
        }
      },
      callbackError: function(error, message) {
        console.error("WebRTC Error:", message);
      }
    });
  </script>
</body>
</html>`;
}
